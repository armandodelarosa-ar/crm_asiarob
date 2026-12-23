$ErrorActionPreference = 'Stop'
Set-Location (Split-Path (Split-Path $PSScriptRoot))
$archive = Join-Path $env:TEMP ('crm-' + [guid]::NewGuid() + '.tgz')
$target = 'automation-ar'
$options = @('-o','BatchMode=yes','-o','StrictHostKeyChecking=yes','-o','ConnectTimeout=12','-o','ServerAliveInterval=15')
if ((ssh -G $target | Select-String '^hostname ').Line.Trim() -ne 'hostname 142.93.126.234') { throw 'Destino SSH incorrecto' }
tar -czf $archive dist server/db.js server/read.js server/write.js src/lib/roles.js db/005_coordinator.sql deploy/pm2/coordinadores.sh
if ($LASTEXITCODE) { throw 'Error al empaquetar' }
$digest = (Get-FileHash $archive).Hash.ToLowerInvariant()
$remote = 'crm-' + $digest + '.tgz'
scp @options $archive "${target}:$remote"
if ($LASTEXITCODE) { throw 'No se pudo transferir el paquete' }
$command = "set -efu; cd /root; d=`$(mktemp -d /root/crm-coord-XXXXXXXX); cd `$d; cp /home/berny/$remote release.tgz; echo $digest *release.tgz | sha256sum -c -; tar -xzf release.tgz; bash deploy/pm2/coordinadores.sh"
ssh @options -t $target "set -o pipefail; sudo bash -c '$command' | tee ~/crm-coord-$digest.log"
if ($LASTEXITCODE) { throw 'No se pudo completar la publicacion' }

