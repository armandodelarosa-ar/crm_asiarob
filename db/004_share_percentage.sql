BEGIN;
SET LOCAL lock_timeout = '3s';
-- NULL distingue los compartidos históricos que aún no tienen reparto.
ALTER TABLE crm.collaborators ADD COLUMN IF NOT EXISTS share_percentage numeric(5,2)
  CHECK (share_percentage BETWEEN 0 AND 100);
INSERT INTO crm.schema_versions(version) VALUES ('004_share_percentage')
ON CONFLICT DO NOTHING;
COMMIT;
