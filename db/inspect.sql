-- Ejecutar mediante psql -X -v ON_ERROR_STOP=1 en la base confirmada.
BEGIN READ ONLY;
SET LOCAL statement_timeout = '5s';
SELECT current_database(), pg_is_in_recovery(), pg_postmaster_start_time();
SELECT name, setting FROM pg_settings WHERE name IN
 ('server_version','port','listen_addresses','ssl','max_connections','TimeZone','archive_mode','wal_level');
SELECT count(*) AS connections FROM pg_stat_activity WHERE datname=current_database();
SELECT nspname FROM pg_namespace WHERE nspname='crm';
SELECT table_schema,table_name,column_name,data_type
FROM information_schema.columns WHERE table_schema IN ('crm','public')
ORDER BY table_schema,table_name,ordinal_position;
COMMIT;
