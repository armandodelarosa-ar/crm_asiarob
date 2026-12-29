param([ValidateSet('start','stop','test','api','init','calendar')][string]$Action='start')
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
$root=Join-Path $env:LOCALAPPDATA 'AsiaRobotica-CRM16'
$data=Join-Path $root 'data'
$key=Join-Path $root 'local.key'
$port=if ($env:CRM_LOCAL_PORT) { [int]$env:CRM_LOCAL_PORT } else { 56839 }
function Check-Exit { if ($LASTEXITCODE) {throw "Error $LASTEXITCODE"} }
if ($Action -eq 'init' -and !(Test-Path $root)) {
 New-Item -ItemType Directory -Path $root | Out-Null
 icacls $root /inheritance:r /grant:r "$([Security.Principal.WindowsIdentity]::GetCurrent().Name):(OI)(CI)F" | Out-Null
 Check-Exit
 [guid]::NewGuid().ToString('N') | Set-Content -Encoding ascii $key
 initdb -D $data -U crm_local -A scram-sha-256 --pwfile=$key --locale=C -E UTF8
 Check-Exit
}
if ((Get-Content "$data/PG_VERSION") -ne '16') {throw 'Se requiere PostgreSQL 16 local'}
if ($Action -eq 'stop') {pg_ctl -D $data -w stop; Check-Exit; exit}
pg_ctl -D $data status | Out-Null
if ($LASTEXITCODE) {
 pg_ctl -D $data -l "$root/server.log" -o "-p $port -h 127.0.0.1" -w start
 Check-Exit
}
if ($Action -eq 'start') {exit}
if ($Action -in 'api','test','calendar') {
 $env:CRM_RUNTIME_KEY=(Get-Content "$root/runtime.key" -Raw).Trim()
}
if ($Action -notin 'api','calendar') { $env:CRM_LOCAL_KEY=(Get-Content $key -Raw).Trim() }
try {
 if ($Action -eq 'api') {node server/index.js}
 elseif ($Action -eq 'calendar') {node server/index.js --calendar-sync}
 elseif ($Action -eq 'test') {node --test server/integration.test.js}
 else {node server/setup.js}
 Check-Exit
} finally {Remove-Item Env:CRM_LOCAL_KEY,Env:CRM_RUNTIME_KEY -ErrorAction SilentlyContinue}
