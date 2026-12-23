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
grep -q index-DDumlJB9.js "$web/index.html"
systemctl is-active --quiet pm2-berny
runapi() { (cd "$api" && runuser -u berny -- env -i HOME=/home/berny USER=berny PATH=/home/berny/.local/bin:/usr/bin:/bin "$@"); }
pgcrm() {
  docker exec -i -u postgres n8n-postgres sh -c 'exec "$0" -h /var/run/postgresql -U "${POSTGRES_USER:-postgres}" -w -d crm_asiarob "$@"' "$@"
}
sqlcrm() { pgcrm psql -X -v ON_ERROR_STOP=1 -qAt "$@"; }
[[ $(sqlcrm -c "SELECT current_database()='crm_asiarob' AND EXISTS(SELECT FROM crm.schema_versions WHERE version='005_coordinator')") == t ]]
backup=$(mktemp -d /opt/asiarob-crm/backup/empresas-XXXXXXXX)
echo "Respaldo $backup"
cp -a "$web" "$backup/web"
files=(server/api.js server/db.js server/read.js server/write.js)
runapi tar -C "$api" -cf - "${files[@]}" > "$backup/api.tar"
pgcrm pg_dump -Fc > "$backup/crm.dump"
docker exec -i -u postgres n8n-postgres pg_restore -f /dev/null < "$backup/crm.dump"
(cd "$backup" && sha256sum crm.dump api.tar web/index.html >SHA256SUMS && sha256sum -c SHA256SUMS)
{ echo 'SET ROLE crm_owner;'; sed '/^COMMIT;/i GRANT SELECT, INSERT, UPDATE ON crm.companies TO crm_runtime;' db/006_companies.sql; } | sqlcrm
sqlcrm -c "SET ROLE crm_runtime; SELECT count(*) AS empresas FROM crm.companies; SELECT count(*) AS vinculados FROM crm.leads WHERE company_id IS NOT NULL;"
[[ $(sqlcrm -c "SELECT count(*) FROM crm.leads l LEFT JOIN crm.companies c ON l.company_id=c.id WHERE l.company IS DISTINCT FROM c.name") == 0 ]]
restart_api() {
  runapi pm2 restart crm-ventas-api >/dev/null &&
  curl --retry 10 --retry-delay 1 --retry-all-errors --max-time 4 -fsS -H "Host: $domain" http://127.0.0.1:13101/health | grep -q '"ok"'
}
rollback() {
  trap - ERR
  echo 'Restaurando API y web anteriores. La columna nueva es compatible con la versión anterior.'
  cp -p "$backup/web/index.html" "$web/index.html"
  runapi tar -xf - -C "$api" < "$backup/api.tar"
  restart_api
  exit 1
}
trap rollback ERR
tar -cf - "${files[@]}" | runapi tar -xf - -C "$api"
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
