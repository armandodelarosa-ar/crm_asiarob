BEGIN;
CREATE TABLE IF NOT EXISTS crm.accounts(
 user_id text PRIMARY KEY REFERENCES crm.users, salt text NOT NULL, digest text NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS users_name ON crm.users(lower(name));
CREATE TABLE IF NOT EXISTS crm.management(
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, lead_id text NOT NULL REFERENCES crm.leads,
 actor text NOT NULL REFERENCES crm.users, target text NOT NULL REFERENCES crm.users,
 kind text NOT NULL, previous text, reason text, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS crm.collaborators(
 lead_id text REFERENCES crm.leads, user_id text REFERENCES crm.users, active boolean NOT NULL,
 PRIMARY KEY(lead_id,user_id)
);
INSERT INTO crm.schema_versions(version) VALUES ('003_access') ON CONFLICT DO NOTHING;
COMMIT;