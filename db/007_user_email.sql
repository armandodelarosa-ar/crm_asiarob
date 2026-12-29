BEGIN;
SET LOCAL lock_timeout = '3s';
-- Cuenta de Google Workspace donde se agendan los seguimientos del usuario.
-- No se llama "email" para que las consultas anteriores, que unen leads y users, sigan funcionando.
ALTER TABLE crm.users ADD COLUMN IF NOT EXISTS google_email text;
INSERT INTO crm.schema_versions(version) VALUES ('007_user_email') ON CONFLICT DO NOTHING;
COMMIT;
