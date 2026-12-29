#!/bin/bash
set -Eeuo pipefail
umask 077
[[ $EUID == 0 && $(hostname -s) == automation-sever ]]
exec 9>/run/lock/crm-ventas-pm2.lock
flock -n 9
api=/home/berny/api/crm-ventas
domain=ventascrm.desarrollotecnologicoar.com
web=/var/www/ventascrm-reparto-20261222000909
grep -Fq "root $web;" "/etc/nginx/sites-available/$domain"
test -s "$web/index.html"
systemctl is-active --quiet pm2-berny
runapi() { (cd "$api" && runuser -u berny -- env -i HOME=/home/berny USER=berny PATH=/home/berny/.local/bin:/usr/bin:/bin "$@"); }
pgcrm() {
  docker exec -i -u postgres n8n-postgres sh -c 'exec "$0" -h /var/run/postgresql -U "${POSTGRES_USER:-postgres}" -w -d crm_asiarob "$@"' "$@"
}
sqlcrm() { pgcrm psql -X -v ON_ERROR_STOP=1 -qAt "$@"; }
[[ $(sqlcrm -c "SELECT current_database()='crm_asiarob' AND EXISTS(SELECT FROM crm.schema_versions WHERE version='006_companies')") == t ]]
backup=$(mktemp -d /opt/asiarob-crm/backup/calendar-XXXXXXXX)
echo "Respaldo $backup"
cp -a "$web" "$backup/web"
files=(server/pm2.js server/api.js server/db.js server/read.js server/write.js)
runapi tar -C "$api" -cf - "${files[@]}" > "$backup/api.tar"
pgcrm pg_dump -Fc > "$backup/crm.dump"
docker exec -i -u postgres n8n-postgres pg_restore -f /dev/null < "$backup/crm.dump"
(cd "$backup" && sha256sum crm.dump api.tar web/index.html >SHA256SUMS && sha256sum -c SHA256SUMS)
{ echo 'SET ROLE crm_owner;'; cat db/007_user_email.sql; } | sqlcrm
sqlcrm -c "SET ROLE crm_runtime; SELECT google_email FROM crm.users LIMIT 0;"
cp deploy/pm2/pm2.js server/pm2.js
runapi /home/berny/.local/bin/node --input-type=module -e "import fs from 'node:fs';import crypto from 'node:crypto';const k=JSON.parse(fs.readFileSync('/home/berny/.config/asiarob-crm/google-key.json','utf8'));if(!k.client_email || !crypto.createPrivateKey(k.private_key))process.exit(1)"
if test -f "$api/server/calendar.js"; then
  runapi tar -C "$api" -cf - server/calendar.js > "$backup/calendar.tar"
fi
restart_api() {
  runapi pm2 restart crm-ventas-api >/dev/null &&
  curl --retry 10 --retry-delay 1 --retry-all-errors --max-time 4 -fsS -H "Host: $domain" http://127.0.0.1:13101/health | grep -q '"ok"'
}
rollback() {
  trap - ERR
  echo 'Restaurando API y web anteriores. La columna nueva es compatible con la versión anterior.'
  cp -p "$backup/web/index.html" "$web/index.html"
  runapi tar -xf - -C "$api" < "$backup/api.tar"
  if test -f "$backup/calendar.tar"; then runapi tar -xf - -C "$api" < "$backup/calendar.tar"; fi
  restart_api
  exit 1
}
trap rollback ERR
tar -cf - server/calendar.js "${files[@]}" | runapi tar -xf - -C "$api"
runapi /home/berny/.local/bin/node "$api/server/pm2.js" --check
restart_api
install -m 644 dist/assets/* "$web/assets/"
install -m 644 dist/index.html "$web/index.next"
mv "$web/index.next" "$web/index.html"
curl -fsS --max-time 10 "https://$domain/" | cmp - dist/index.html
for asset in dist/assets/*; do
  curl -fsS --max-time 12 "https://$domain/${asset#dist/}" | cmp - "$asset"
done
test "$(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "https://$domain/api/bootstrap")" = 401
trap - ERR
echo 'CRM publicado y verificado'
