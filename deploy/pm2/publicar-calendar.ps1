$ErrorActionPreference = 'Stop'
Set-Location (Split-Path (Split-Path $PSScriptRoot))
$archive = Join-Path $env:TEMP ('crm-' + [guid]::NewGuid() + '.tgz')
$target = 'automation-ar'
$options = @('-o','BatchMode=yes','-o','StrictHostKeyChecking=yes','-o','ConnectTimeout=12','-o','ServerAliveInterval=15')
if ((ssh -G $target | Select-String '^hostname ').Line.Trim() -ne 'hostname 142.93.126.234') { throw 'Destino SSH incorrecto' }
$key = Join-Path $env:LOCALAPPDATA 'AsiaRobotica-CRM16/google-key.json'
if (!(Test-Path -LiteralPath $key)) { throw 'Falta google-key.json' }
npm.cmd run build
if ($LASTEXITCODE) { throw 'Error al compilar' }
ssh @options $target 'umask 077; mkdir -p ~/.config/asiarob-crm && chmod 700 ~/.config/asiarob-crm && test ! -e ~/.config/asiarob-crm/google-key.json.new'
if ($LASTEXITCODE) { throw 'Revisa el directorio de Calendar' }
scp @options $key "${target}:.config/asiarob-crm/google-key.json.new"
if ($LASTEXITCODE) { throw 'Error al transferir la clave' }
ssh @options $target 'cd ~/.config/asiarob-crm && chmod 600 google-key.json.new && if test -e google-key.json; then cmp -s google-key.json.new google-key.json && rm google-key.json.new; else mv google-key.json.new google-key.json; fi'
if ($LASTEXITCODE) { throw 'Revisa la clave existente en el servidor' }
tar -czf $archive dist server/db.js server/read.js server/write.js server/api.js server/calendar.js deploy/pm2/pm2.js db/007_user_email.sql deploy/pm2/calendar.sh
if ($LASTEXITCODE) { throw 'Error al empaquetar' }
$digest = (Get-FileHash $archive).Hash.ToLowerInvariant()
$remote = 'crm-' + $digest + '.tgz'
scp @options $archive "${target}:$remote"
if ($LASTEXITCODE) { throw 'No se pudo transferir el paquete' }
$command = "set -efu; cd /root; d=`$(mktemp -d /root/crm-calendar-XXXXXXXX); cd `$d; cp /home/berny/$remote release.tgz; echo $digest *release.tgz | sha256sum -c -; tar -xzf release.tgz; bash deploy/pm2/calendar.sh"
ssh @options -t $target "set -o pipefail; sudo bash -c '$command' | tee ~/crm-calendar-$digest.log"
if ($LASTEXITCODE) { throw 'No se pudo completar la publicacion' }
