BEGIN;
SET LOCAL lock_timeout = '3s';
ALTER TABLE crm.users ADD COLUMN IF NOT EXISTS coordinator_id text
  REFERENCES crm.users(id) ON DELETE SET NULL
  CHECK (coordinator_id IS NULL OR (role = 'Asesor' AND coordinator_id <> id));
CREATE INDEX IF NOT EXISTS users_coordinator ON crm.users(coordinator_id);
INSERT INTO crm.schema_versions(version) VALUES ('005_coordinator') ON CONFLICT DO NOTHING;
COMMIT;
