"""Ejecutar desde la terminal local. No recibe ni guarda contraseñas en Windows."""
import base64
from pathlib import Path
import subprocess
import sys


def main():
    if len(sys.argv) != 1:
        raise SystemExit("No se admiten argumentos.")
    node = Path(__file__).with_name("recuperar-admin.mjs").read_text(encoding="utf-8")
    code = "node = " + repr(node) + "\n" + REMOTE
    payload = base64.b64encode(code.encode()).decode()
    command = "sudo /usr/bin/python3 -I -B -c \"import base64;exec(base64.b64decode('" + payload + "'))\""
    return subprocess.call(["ssh", "-t", "-o", "StrictHostKeyChecking=yes",
                            "-o", "UpdateHostKeys=no", "automation-ar", command])


REMOTE = r'''
import getpass, json, subprocess, sys, warnings, urllib.request

def check(ok, message):
    if not ok:
        raise SystemExit(message)

def run(*args):
    return subprocess.check_output(args, timeout=10, stderr=subprocess.DEVNULL).decode().strip()

def recover():
    check(sys.stdin.isatty(), "Se requiere una terminal SSH interactiva.")
    check(run("curl","-fsS","--max-time","4","http://169.254.169.254/metadata/v1/id")=="628988096",
          "Droplet distinto. Operación cancelada.")
    ids=run("docker","ps","-q","--no-trunc","--filter","label=com.docker.compose.project=asiarob-crm",
            "--filter","label=com.docker.compose.service=api").splitlines()
    if not ids and run("systemctl","is-active","pm2-berny.service")=="active":
        cmd=["runuser","-u","berny","--","env","-i","-C","/home/berny/api/crm-ventas",
             "HOME=/home/berny","PATH=/home/berny/.local/bin:/usr/bin:/bin",
             "PGDATABASE=crm_asiarob","PGHOST=n8n-postgres","PGUSER=crm_runtime","CRM_PM2=1"]
    else:
        check(len(ids)==1, "Se esperaba una sola API del CRM en ejecución.")
        target=ids[0]
        check(run("docker","inspect","-f","{{.Config.Image}}",target)=="asiarob-crm-api:shared16",
              "Imagen de producción inesperada.")
        cmd=["docker","exec","-i","-w","/app",target]
    for path, expected in [
        ("server/db.js","a8ea3c3a030e5ea270e15be29c96e4a03f06a098c3862fbbed5bc7ee3f732bb1"),
        ("server/api.js","0d83dc988bce78f19656246bee604a0a65553585eaf532873d653d1928cd13c1")]:
        allowed={expected}
        if path=="server/db.js":
            # Misma autenticación, lista de migraciones ampliada con 004_share_percentage.
            allowed.add("c01e1529f320be097e740f6dd8b0c8c19676988e44cf7282db2feca502ad77ae")
        check(run(*cmd,"sha256sum",path).split()[0] in allowed, "Cambió el código de autenticación. Revisar antes de continuar.")
    warnings.simplefilter("error", getpass.GetPassWarning)
    print("CRM de producción · Únicamente Administrador", flush=True)
    password=getpass.getpass("Nueva contraseña del CRM (12 a 256 caracteres): ")
    check(12<=len(password.encode("utf-16-le"))//2<=256 and password.strip(), "Longitud o contenido inválido.")
    check(password==getpass.getpass("Confirma la nueva contraseña: "), "No coinciden. No se cambió la cuenta.")
    result=subprocess.run([*cmd,"node","--input-type=module","-e",node],
                          input=password.encode(), stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,timeout=45)
    check(result.returncode==0 and result.stdout==b"OK",
          "No se confirmó el cambio. Comprueba la cuenta antes de repetir.")
    print("Cambio confirmado en PostgreSQL. Verificando acceso por HTTPS...", flush=True)
    api=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
    def request(path, body, token=None):
        headers={"Content-Type":"application/json"}
        if token:
            headers["Authorization"]="Bearer "+token
        req=urllib.request.Request("https://ventascrm.desarrollotecnologicoar.com/api/"+path,
                                   json.dumps(body).encode(), headers)
        with api.open(req,timeout=12) as res:
            return res.status,res.read()
    try:
        status,raw=request("login",{"name":"Administrador","password":password})
        token=json.loads(raw)["token"]
        check(status==200 and token, "Contraseña actualizada. No se confirmó el acceso.")
    except Exception:
        raise SystemExit("Contraseña actualizada. No se pudo confirmar el login HTTPS. Prueba desde el navegador.")
    try:
        check(request("logout",{},token)[0]==204, "Acceso verificado. No se confirmó el cierre de la sesión de prueba.")
    except Exception:
        raise SystemExit("Acceso verificado. No se confirmó el cierre de la sesión de prueba.")
    print("Acceso de Administrador verificado por HTTPS. Sesión de prueba cerrada.")

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None

try:
    recover()
except (Exception,KeyboardInterrupt):
    raise SystemExit("Procedimiento interrumpido. No se confirmó el resultado. Revisa el acceso antes de repetir.")
'''

if __name__ == "__main__":
    sys.exit(main())
