# Se carga únicamente desde activar.sh reparto, con el paquete verificado en /root.
release=$(realpath "$(dirname "$script")/../..")
[[ $release == /root/crm-reparto-* && -s $release/dist/index.html ]]
[[ $(sha256sum "$api/package-lock.json" | cut -d' ' -f1) == e9529330cffa8fcb4abbedf1236d6e9b7e18ff64c900ed9fbb1b5e37eb93614f ]]
[[ $(sha256sum /var/www/ventascrm-persistente/index.html | cut -d' ' -f1) == c86b5a74f984c99bb18157ead658326d37f9a89081326007313ffe6ae05fa85c ]]
[[ $(docker inspect -f '{{.State.Health.Status}}' n8n-postgres) == healthy ]]
pgcrm() {
  docker exec -i -u postgres n8n-postgres sh -c 'exec "$0" -h /var/run/postgresql -U "${POSTGRES_USER:-postgres}" -w -d crm_asiarob "$@"' "$@"
}
sqlcrm() { pgcrm psql -X -v ON_ERROR_STOP=1 -qAt "$@"; }
[[ $(sqlcrm -c "SELECT current_database()='crm_asiarob' AND current_setting('server_version_num')::int/10000=16 AND to_regclass('crm.collaborators') IS NOT NULL AND EXISTS(SELECT FROM crm.schema_versions WHERE version='003_access')") == t ]]
stamp=$(date -u +%Y%m%d%H%M%S)
backup=$base/backup/reparto-$stamp
web=/var/www/ventascrm-reparto-$stamp
mkdir -m 700 "$backup"
echo "Respaldo: $backup"
cp -p "$conf" "$backup/nginx"
cp -a /var/www/ventascrm-persistente "$backup/web"
usercmd tar -C "$api" -cf - server src/lib ecosystem.config.cjs >"$backup/api.tar"
pgcrm pg_dump -Fc >"$backup/crm.dump"
docker exec -i -u postgres n8n-postgres pg_restore -f /dev/null <"$backup/crm.dump"
(cd "$backup" && sha256sum crm.dump api.tar nginx web/index.html >SHA256SUMS && sha256sum -c SHA256SUMS)
echo 'Aplicando únicamente 004_share_percentage en crm_asiarob'
{ echo 'SET ROLE crm_owner;'; cat "$release/db/004_share_percentage.sql"; } | sqlcrm
[[ $(sqlcrm -c "SELECT count(*) FROM information_schema.columns WHERE table_schema='crm' AND table_name='collaborators' AND column_name='share_percentage' AND numeric_precision=5 AND numeric_scale=2") == 1 ]]
sqlcrm -c "SELECT 'Compartidos activos conservados: '||count(*) FROM crm.collaborators WHERE active"
cp -R "$release/dist" "$web"
chmod -R a+rX "$web"
tar -C "$release" -cf - server src/lib ecosystem.config.cjs | usercmd tar --no-same-owner -xf - -C "$api"
echo 'API, frontend y columna preparados. Comprobando acceso antes de publicar.'
