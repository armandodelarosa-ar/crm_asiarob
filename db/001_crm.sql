BEGIN;
SET LOCAL lock_timeout = '3s';
DO $migration$
BEGIN
  IF to_regnamespace('crm') IS NOT NULL THEN
    IF to_regclass('crm.schema_versions') IS NULL THEN
      RAISE EXCEPTION 'Esquema crm preexistente sin historial reconocido';
    END IF;
    IF EXISTS (SELECT FROM crm.schema_versions WHERE version = '001_crm') THEN
      RETURN;
    END IF;
    RAISE EXCEPTION 'Revisar historial de crm antes de continuar';
  END IF;

  CREATE SCHEMA crm;
  CREATE TABLE crm.schema_versions(version text PRIMARY KEY, applied_at timestamptz DEFAULT now());
  CREATE TABLE crm.teams(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text UNIQUE NOT NULL);
  CREATE TABLE crm.users(
    id text PRIMARY KEY, name text NOT NULL, role text NOT NULL, active boolean NOT NULL DEFAULT true,
    team_id bigint REFERENCES crm.teams, monthly_goal numeric(16,2) CHECK(monthly_goal >= 0),
    weekly_goal numeric(16,2) CHECK(weekly_goal >= 0)
  );
  CREATE TABLE crm.statuses(name text PRIMARY KEY);
  CREATE TABLE crm.origins(name text PRIMARY KEY);
  CREATE TABLE crm.interaction_types(name text PRIMARY KEY);
  CREATE TABLE crm.stages(name text PRIMARY KEY, position integer UNIQUE NOT NULL, terminal boolean NOT NULL);
  CREATE TABLE crm.leads(
    id text PRIMARY KEY, legacy_name text, first_names text, last_names text,
    company text, email text, opt_out boolean NOT NULL DEFAULT false,
    phone text, phone_key text, duplicate_exception jsonb, extra jsonb,
    channel text, initiative text, interest text, other_interest text,
    origin text REFERENCES crm.origins, status text NOT NULL REFERENCES crm.statuses,
    owner_id text REFERENCES crm.users, created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (btrim(concat_ws(' ', legacy_name,first_names,last_names)) <> '')
  );
  -- La interfaz permite teléfonos compartidos con justificación.
  CREATE INDEX leads_phone ON crm.leads(phone_key);
  CREATE INDEX leads_owner ON crm.leads(owner_id,status);
  CREATE TABLE crm.deals(
    id text PRIMARY KEY, lead_id text NOT NULL REFERENCES crm.leads,
    owner_id text REFERENCES crm.users, title text NOT NULL, stage text NOT NULL REFERENCES crm.stages,
    amount numeric(16,2) NOT NULL CHECK(amount >= 0), due date, closed date, reason text,
    UNIQUE(lead_id,id)
  );
  CREATE TABLE crm.tasks(
    id text PRIMARY KEY, lead_id text NOT NULL REFERENCES crm.leads, deal_id text,
    owner_id text REFERENCES crm.users, action text NOT NULL, due_at timestamptz NOT NULL,
    completed_at timestamptz, UNIQUE(lead_id,id),
    FOREIGN KEY(lead_id,deal_id) REFERENCES crm.deals(lead_id,id)
  );
  CREATE INDEX tasks_pending ON crm.tasks(owner_id,due_at) WHERE completed_at IS NULL;
  CREATE TABLE crm.interactions(
    id text PRIMARY KEY, lead_id text NOT NULL REFERENCES crm.leads, deal_id text,
    completed_task_id text UNIQUE, author_id text REFERENCES crm.users,
    kind text NOT NULL REFERENCES crm.interaction_types, channel text, direction text,
    note text, interest text, other_interest text,
    occurred_on date NOT NULL, recorded_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY(lead_id,deal_id) REFERENCES crm.deals(lead_id,id),
    FOREIGN KEY(lead_id,completed_task_id) REFERENCES crm.tasks(lead_id,id)
  );
  CREATE INDEX interactions_history ON crm.interactions(lead_id,occurred_on DESC);
  CREATE TABLE crm.settings(
    singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
    sender text, line text, extra text, show_source boolean NOT NULL DEFAULT true
  );
  CREATE TABLE crm.campaigns(
    id text PRIMARY KEY, subject text NOT NULL, body text NOT NULL, segment text NOT NULL,
    audience_count integer NOT NULL CHECK(audience_count >= 0), created_on date NOT NULL
  );
  INSERT INTO crm.schema_versions(version) VALUES ('001_crm');
END
$migration$;
COMMIT;
