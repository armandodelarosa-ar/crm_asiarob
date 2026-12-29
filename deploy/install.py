"""Primera instalación en el Droplet verificado. Nunca administra el ciclo de vida de n8n."""
import fcntl
import getpass
import hashlib
import hmac
from base64 import b64encode
import http.client
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import signal
import socket
import subprocess
import sys
import time

DOMAIN = 'ventascrm.desarrollotecnologicoar.com'
CONF = Path('/etc/nginx/sites-available') / DOMAIN
OLD = Path('/var/www/ventascrm-20261217')
BASE = Path('/opt/asiarob-crm')
BACK = BASE / 'backup'
WEB = Path('/var/www/ventascrm-persistente')
DB = 'crm_asiarob'
PG = 'n8n-postgres'
ROOT = Path(__file__).resolve().parents[1]
INDEX_SHA = 'bcb721d2b75eea26abb87f5ee9978d02e536c568de1bef149de2cfc1e38f5d7d'
CONF_SHA = '25d074e278bfeb38fcf1fd2f79b4fedc38ffec241239f0bc5c8210fb97db3611'
phase = 'inicio'


def step(name):
    global phase
    phase = name
    print('→', name, flush=True)


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def run(*args, data=None, private=False, binary=False):
    result = subprocess.run(args, input=data if data is not None else b'',
                            stdout=subprocess.PIPE, stderr=subprocess.PIPE if private else None)
    require(result.returncode == 0, 'Falló ' + str(args[0]))
    return result.stdout if binary else result.stdout.decode().strip()


def pg(tool, *args, **kwargs):
    # La imagen oficial proporciona POSTGRES_USER. No se lee POSTGRES_PASSWORD.
    shell = 'exec "$0" -h /var/run/postgresql -U "' + '$' + '{POSTGRES_USER:-postgres}" "$@"'
    return run('docker','exec','-i','-u','postgres',PG,'sh','-c',shell,tool,*args,**kwargs)


def sql(query, db='postgres'):
    require(db in ('postgres', DB), 'Destino SQL no autorizado')
    return pg('psql','-X','-w','-qAt','-v','ON_ERROR_STOP=1','-d',db,data=query.encode())


def dc(*args, **kwargs):
    return run('docker','compose','-p','asiarob-crm','-f','deploy/compose.yaml',*args,**kwargs)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def inspect(fmt):
    return run('docker','inspect','--format',fmt,PG)


def n8n():
    require(run('curl','-fsS','--max-time','8','-o','/dev/null','-w','%{http_code}',
                'http://127.0.0.1:5678/healthz') == '200', 'n8n no responde')
    require(inspect('{{.State.Health.Status}}') == 'healthy', 'PostgreSQL no está healthy')
    return inspect('{{.Id}} {{.State.StartedAt}}')


def preflight():
    step('Comprobar destino, Nginx, n8n y PostgreSQL sin modificar datos')
    require(run('curl','-fsS','--max-time','4','http://169.254.169.254/metadata/v1/id')=='628988096',
            'Droplet incorrecto')
    require((Path('/etc/nginx/sites-enabled')/DOMAIN).resolve()==CONF, 'Sitio inesperado')
    require(digest(CONF)==CONF_SHA and digest(OLD/'index.html')==INDEX_SHA, 'La página o Nginx han cambiado')
    require(not WEB.exists(), 'El directorio de publicación ya existe')
    run('nginx','-t')
    require(run('curl','-fsS','--max-time','10','https://'+DOMAIN+'/',binary=True)==(OLD/'index.html').read_bytes(),
            'Revisar HTTPS y DNS')
    current=n8n()
    require(not run('docker','ps','-aq','--filter','label=com.docker.compose.project=asiarob-crm'),
            'Existe otro despliegue del CRM')
    require(not run('docker','port',PG), 'PostgreSQL tiene puertos publicados')
    mounts=json.loads(inspect('{{json .Mounts}}'))
    require(any(m['Type'] in ('bind','volume') and m['Destination'] in
                ('/var/lib/postgresql/data','/var/lib/postgresql') for m in mounts),
            'No se confirmó persistencia de PostgreSQL')
    networks=json.loads(inspect('{{json .NetworkSettings.Networks}}'))
    candidates=[n for n in networks if n not in ('bridge','none','host')]
    require(len(candidates)==1, 'No se pudo identificar una única red privada Docker')
    network=candidates[0]
    require(re.fullmatch(r'[a-zA-Z0-9_.-]+',network) and
            run('docker','network','inspect','-f','{{.Driver}}',network)=='bridge','Red no admitida')
    os.environ['CRM_NETWORK']=network
    dc('config','-q')
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',13100))
    require(sql("""SELECT current_setting('server_version_num')::int/10000=16
        AND current_user IN (SELECT rolname FROM pg_roles WHERE rolsuper)
        AND NOT pg_is_in_recovery()
        AND NOT EXISTS(SELECT FROM pg_database WHERE datname='crm_asiarob')
        AND NOT EXISTS(SELECT FROM pg_roles WHERE rolname IN ('crm_owner','crm_runtime'))
        AND EXISTS(SELECT FROM pg_database WHERE datname='n8n')
        AND current_setting('max_connections')::int - (SELECT count(*) FROM pg_stat_activity) >= 12;""")=='t',
        'Revisar PostgreSQL 16, permisos, conexiones libres o nombres existentes')
    return current


def backup():
    step('Respaldar la demo y la configuración original')
    BACK.mkdir(mode=0o700)
    shutil.copy2(CONF,BACK/'nginx')
    shutil.copytree(OLD,BACK/'web',symlinks=True)
    for entry in OLD.rglob('*'):
        if entry.is_file():
            require(digest(entry)==digest(BACK/'web'/entry.relative_to(OLD)), 'Copia web incompleta')
    require(digest(BACK/'nginx')==CONF_SHA,'Copia de Nginx incorrecta')
    (BASE/'release').write_text(str(ROOT))
    (BASE/'network').write_text(os.environ['CRM_NETWORK'])


def verifier(key):
    # El secreto es hexadecimal ASCII. PostgreSQL recibe solo un verificador SCRAM.
    salt=secrets.token_bytes(16)
    salted=hashlib.pbkdf2_hmac('sha256',key,salt,4096)
    stored=hashlib.sha256(hmac.digest(salted,b'Client Key','sha256')).digest()
    server=hmac.digest(salted,b'Server Key','sha256')
    return b'SCRAM-SHA-256$4096:'+b64encode(salt)+b'$'+b64encode(stored)+b':'+b64encode(server)


def database():
    step('Crear exclusivamente crm_asiarob y roles dedicados')
    private=BASE/'private'
    private.mkdir(mode=0o700)
    key=secrets.token_hex(32).encode()
    runtime=private/'runtime'
    runtime.write_bytes(key)
    os.chown(runtime,0,1000)
    runtime.chmod(0o440)
    sql("""BEGIN;
      CREATE ROLE crm_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE;
      CREATE ROLE crm_runtime NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT CONNECTION LIMIT 8;
      COMMIT;
      CREATE DATABASE crm_asiarob OWNER crm_owner TEMPLATE template0 ENCODING 'UTF8';
      REVOKE ALL ON DATABASE crm_asiarob FROM PUBLIC;
      GRANT CONNECT ON DATABASE crm_asiarob TO crm_runtime;""")
    pg('psql','-X','-w','-v','ON_ERROR_STOP=1','-d','postgres',
       data=b"ALTER ROLE crm_runtime PASSWORD '"+verifier(key)+b"';\n",private=True)
    step('Aplicar las migraciones y permisos del CRM')
    for name in ['db/001_crm.sql','db/002_catalogs.sql','db/003_access.sql','db/004_share_percentage.sql','db/005_coordinator.sql','db/006_companies.sql','db/007_user_email.sql','deploy/grants.sql']:
        sql("SET ROLE crm_owner;\n"+Path(name).read_text(encoding='utf8'),DB)
    sql("ALTER ROLE crm_runtime LOGIN;")

def check_api(password, public=False):
    def request(method, path, expected, payload=None, token=None):
        conn=(http.client.HTTPSConnection(DOMAIN,timeout=10) if public else
              http.client.HTTPConnection('127.0.0.1',13100,timeout=10))
        headers={'Host':DOMAIN,'Origin':'https://'+DOMAIN,'Content-Type':'application/json'}
        if token:
            headers['Authorization']='Bearer '+token
        try:
            conn.request(method,'/api/'+path,json.dumps(payload) if payload else None,headers)
            result=conn.getresponse()
            raw=result.read()
            require(result.status==expected, 'Respuesta inesperada en '+path+' HTTP '+str(result.status))
            return json.loads(raw) if raw else None
        finally:
            conn.close()
    request('GET','bootstrap',401)
    login=request('POST','login',200,{'name':'Administrador','password':password})
    token=login['token']
    state=request('GET','bootstrap',200,token=token)
    require(state['me']['role']=='Sistemas' and len(state['catalogs']['stages'])==5,
            'Perfil o catálogos incorrectos')
    request('POST','logout',204,token=token)
    request('GET','bootstrap',401,token=token)


def replace_conf(content):
    tmp=CONF.with_name(CONF.name+'.crm-staging')
    with tmp.open('xb') as f:
        f.write(content)
    shutil.copymode(BACK/'nginx',tmp)
    os.replace(tmp,CONF)
    run('nginx','-t')
    run('systemctl','reload','nginx')
    time.sleep(2)


def rollback():
    step('Recuperar sitio anterior sin eliminar datos')
    require(digest(BACK/'nginx')==CONF_SHA and digest(OLD/'index.html')==INDEX_SHA,'Revisar respaldo')
    if digest(CONF)!=CONF_SHA:
        require(digest(CONF)==digest(BASE/'nginx.new'),'Nginx cambió fuera del instalador')
        replace_conf((BACK/'nginx').read_bytes())
    require(run('curl','-fsS','--max-time','10','https://'+DOMAIN+'/',binary=True)==(OLD/'index.html').read_bytes(),
            'Revisar sitio anterior')
    if (BASE/'api-started').exists():
        os.environ['CRM_NETWORK']=(BASE/'network').read_text()
        dc('stop','api')
    n8n()
    print('Sitio anterior verificado. Se conservan la base CRM y sus respaldos.')


def publish():
    step('Publicar React y conectar el proxy HTTPS')
    require(digest(CONF)==CONF_SHA,'Configuración modificada durante la instalación')
    shutil.copytree('dist',WEB)
    for item in [WEB,*WEB.rglob('*')]:
        item.chmod(0o755 if item.is_dir() else 0o644)
    old='    root '+str(OLD)+';'
    text=CONF.read_text()
    require(text.count(old)==1 and 'location /api/' not in text,'Revisar configuración del sitio')
    text=text.replace(old,'    root '+str(WEB)+r""";
    location /api/ {
        proxy_pass http://127.0.0.1:13100;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto https;
    }""")
    (BASE/'nginx.new').write_text(text)
    replace_conf(text.encode())
    for path in [WEB/'index.html',*(WEB/'assets').glob('*')]:
        url='https://'+DOMAIN+'/'+(str(path.relative_to(WEB)) if path.name!='index.html' else '')
        require(run('curl','-fsS','--max-time','10',url,binary=True)==path.read_bytes(),'Revisar '+url)


def install():
    previous=preflight()
    require(not BASE.exists(),'Ya existe /opt/asiarob-crm. Revisar la instalación previa.')
    require(sys.stdin.isatty(),'Usar una terminal interactiva')
    password=getpass.getpass('Elige la contraseña NUEVA de Administrador del CRM (12-128 caracteres): ')
    require(12<=len(password)<=128 and password.strip()==password and
            password==getpass.getpass('Repite la contraseña del CRM: '),'Contraseña inválida o distinta')
    BASE.mkdir(mode=0o700)
    backup()
    step('Construir la imagen de Express')
    dc('build','api')
    database()
    step('Crear administrador y verificar las 16 tablas, catálogos y ausencia de registros comerciales')
    dc('run','--rm','--no-deps','-T','api','node','server/production.js','init',data=password.encode())
    sql(Path('deploy/verify.sql').read_text(),DB)
    step('Respaldar la base inicial y comprobar el archivo')
    dump=BACK/'crm-inicial.dump'
    dump.write_bytes(pg('pg_dump','-w','-Fc','-d',DB,binary=True))
    run('docker','exec','-i','-u','postgres',PG,'pg_restore','-f','/dev/null',data=dump.read_bytes())
    manifest=BACK/'SHA256SUMS'
    manifest.write_text(''.join(digest(p)+'  '+str(p)+'\n' for p in [dump,BACK/'nginx',BACK/'web/index.html']))
    run('sha256sum','-c',str(manifest))
    step('Verificar API y autenticación antes de publicar')
    (BASE/'api-started').touch()
    dc('up','-d','--no-build','api')
    run('curl','-fsS','--retry','10','--retry-all-errors','--retry-delay','2',
        '--max-time','4','-H','Host: '+DOMAIN,'http://127.0.0.1:13100/health')
    check_api(password)
    require(previous==n8n(),'Cambió el estado de PostgreSQL')
    publish()
    step('Probar inicio y cierre de sesión por HTTPS y comprobar n8n')
    check_api(password,True)
    require(previous==n8n(),'Revisar estado de PostgreSQL')
    print('CRM activo en https://'+DOMAIN+' — Administrador. 16 tablas, catálogos, acceso y n8n verificados.')


def main():
    os.umask(0o077)
    os.chdir(ROOT)
    require(os.geteuid()==0 and ROOT.stat().st_uid==0,'Usar el directorio privado de root')
    with open('/run/lock/asiarob-crm.lock','a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        if sys.argv[1:]==['rollback']:
            require((BASE/'release').read_text()==str(ROOT),'Versión distinta')
            rollback()
            return
        require(len(sys.argv)==1,'Opción desconocida')
        for sig in (signal.SIGTERM,signal.SIGHUP):
            signal.signal(sig,lambda *_: sys.exit(1))
        fresh=not BASE.exists()
        try:
            install()
        except BaseException:
            print('Instalación interrumpida en:',phase,flush=True)
            if fresh and (BASE/'release').exists():
                print('Se conservan respaldos, imagen, roles y base que ya se hayan creado en esta ejecución.')
                if (BASE/'api-started').exists():
                    rollback()
            raise


if __name__=='__main__':
    main()
