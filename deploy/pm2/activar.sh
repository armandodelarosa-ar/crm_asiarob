#!/bin/bash
set -Eeuo pipefail
umask 077
[[ $EUID == 0 ]]
base=/opt/asiarob-crm
state=$base/pm2
api=/home/berny/api/crm-ventas
domain=ventascrm.desarrollotecnologicoar.com
conf=/etc/nginx/sites-available/$domain
unit=/etc/systemd/system/pm2-berny.service
bin=/home/berny/.local/bin
usercmd() { runuser -u berny -- env -i HOME=/home/berny USER=berny PATH="$bin:/usr/bin:/bin" "$@"; }
prepare() {
  net=$(cat "$base/network")
  [[ $net =~ ^[A-Za-z0-9_.-]+$ ]]
  for i in {1..30}; do
    ip=$(docker inspect -f "{{(index .NetworkSettings.Networks \"$net\").IPAddress}}" n8n-postgres 2>/dev/null || true)
    if [[ $ip =~ ^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.) ]]; then break; fi
    sleep 2
  done
  [[ $ip =~ ^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.) ]]
  install -d -m 750 -o root -g berny /run/asiarob-crm
  install -o root -g berny -m 640 "$base/private/runtime" /run/asiarob-crm/runtime
  echo "$ip" >/run/asiarob-crm/host
  chgrp berny /run/asiarob-crm/host
  chmod 640 /run/asiarob-crm/host
}
if [[ $* == prepare ]]; then prepare; exit; fi
script=$(realpath "$0")
cd /
[[ $(curl -fsS --max-time 4 http://169.254.169.254/metadata/v1/id) == 628988096 ]]
exec 9>/run/lock/crm-ventas-pm2.lock
flock -n 9
old=$(docker ps -aq --no-trunc --filter label=com.docker.compose.project=asiarob-crm --filter label=com.docker.compose.service=api)
[[ $old =~ ^[a-f0-9]{64}$ && $(docker inspect -f '{{.Config.Image}}' "$old") == asiarob-crm-api:shared16 ]]
health() {
  curl -fsS --max-time 3 --retry 10 --retry-delay 1 --retry-all-errors -H "Host: $domain" "http://127.0.0.1:$1/health" | grep -q '"ok"'
}
check_site() {
  [[ $(curl -sS -o /dev/null --max-time 10 -w '%{http_code}' "https://$domain/api/bootstrap") == 401 ]]
  curl -fsS --max-time 5 http://127.0.0.1:5678/healthz >/dev/null
}
rollback() {
  trap - ERR
  echo 'Restaurando API anterior'
  [[ $(cat "$state/container") == "$old" ]]
  if [[ $(docker inspect -f '{{.State.Running}}' "$old") != true ]]; then docker start "$old" >/dev/null; fi
  health 13100
  if ! cmp -s "$conf" "$state/nginx.before"; then
    cmp -s "$conf" "$state/nginx.after" || { echo 'Nginx cambió externamente, revisar manualmente'; exit 1; }
    cp -p "$state/nginx.before" "$conf"
    nginx -t
    systemctl reload nginx
  fi
  check_site
  systemctl disable --now pm2-berny.service
  echo 'API Docker restaurada'
}
if [[ $* == rollback ]]; then rollback; exit; fi
[[ ( $# == 0 || $* == reparto ) && ! -e $unit && ! -e $state ]]
[[ $(readlink -f /etc/nginx/sites-enabled/$domain) == "$conf" ]]
[[ $(sha256sum "$conf" | cut -d' ' -f1) == d92acad88ddd348d5e0802dc3764613465c3e66010bcab3beb955c45947ce5b1 ]]
[[ $(grep -c 'proxy_pass http://127\.0\.0\.1:13100;' "$conf") == 1 ]]
[[ -z $(ss -H -lnt 'sport = :13101') ]]
[[ ! -s /home/berny/.pm2/pm2.pid ]] || { echo 'Ya existe un daemon PM2. Revisar antes de continuar.'; exit 1; }
check_site
health 13100
nginx -t
prepare
if [[ $* == reparto ]]; then
  source "$(dirname "$script")/reparto.sh"
fi
usercmd "$bin/node" "$api/server/pm2.js" --check
mkdir "$state"
install -o root -g root -m 700 "$script" "$state/activar.sh"
echo "$old" >"$state/container"
cp -p "$conf" "$state/nginx.before"
sed 's|proxy_pass http://127\.0\.0\.1:13100;|proxy_pass http://127.0.0.1:13101;|' "$conf" >"$state/nginx.after"
if [[ $* == reparto ]]; then
  sed -i "s|^    root /var/www/ventascrm-persistente;|    root $web;|" "$state/nginx.after"
  grep -Fxq "    root $web;" "$state/nginx.after"
fi
cat >"$unit" <<'UNIT'
[Unit]
Description=PM2 CRM ventas de berny
After=network-online.target docker.service
Wants=network-online.target docker.service
[Service]
Type=forking
User=berny
Environment=HOME=/home/berny
Environment=PM2_HOME=/home/berny/.pm2
Environment=PATH=/home/berny/.local/bin:/usr/bin:/bin
WorkingDirectory=/home/berny/api/crm-ventas
PIDFile=/home/berny/.pm2/pm2.pid
ExecStartPre=+/bin/bash /opt/asiarob-crm/pm2/activar.sh prepare
ExecStart=/home/berny/.local/bin/pm2 start ecosystem.config.cjs
ExecStop=/home/berny/.local/bin/pm2 delete crm-ventas-api
Restart=on-failure
RestartSec=8
UMask=0077
[Install]
WantedBy=multi-user.target
UNIT
chmod 644 "$unit"
systemctl daemon-reload
trap 'rollback; exit 1' ERR
systemctl enable --now pm2-berny.service
health 13101
usercmd "$bin/pm2" save
cp "$state/nginx.after" "$conf"
nginx -t
systemctl reload nginx
sleep 2
check_site
if [[ $* == reparto ]]; then
  curl -fsS --max-time 12 "https://$domain/" | cmp - "$web/index.html"
  for asset in "$web"/assets/*; do
    curl -fsS --max-time 12 "https://$domain/assets/$(basename "$asset")" | cmp - "$asset"
  done
fi
docker stop --time 15 "$old" >/dev/null
check_site
health 13101
usercmd "$bin/pm2" list
trap - ERR
echo 'CRM activo con PM2 en 127.0.0.1:13101'
