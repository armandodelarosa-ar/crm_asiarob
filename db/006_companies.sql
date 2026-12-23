BEGIN;
SET LOCAL lock_timeout = '3s';
CREATE TABLE IF NOT EXISTS crm.companies (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name text NOT NULL CHECK (btrim(name) <> ''),
  created_by text REFERENCES crm.users(id)
);
CREATE UNIQUE INDEX IF NOT EXISTS companies_name ON crm.companies(lower(name));
ALTER TABLE crm.leads ADD COLUMN IF NOT EXISTS company_id text REFERENCES crm.companies(id);
CREATE INDEX IF NOT EXISTS leads_company ON crm.leads(company_id);

-- Mantener compatibles las capturas por nombre y la versión anterior de la API.
CREATE OR REPLACE FUNCTION crm.link_company() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.company := nullif(btrim(regexp_replace(NEW.company, '[[:space:]]+', ' ', 'g')), '');
  IF NEW.company IS NULL THEN
    NEW.company_id := NULL;
  ELSE
    INSERT INTO crm.companies(name) VALUES (NEW.company) ON CONFLICT DO NOTHING;
    SELECT id, name INTO STRICT NEW.company_id, NEW.company
      FROM crm.companies WHERE lower(name) = lower(NEW.company);
  END IF;
  RETURN NEW;
END;
$$;
CREATE OR REPLACE TRIGGER leads_company_link BEFORE INSERT OR UPDATE OF company ON crm.leads
  FOR EACH ROW EXECUTE FUNCTION crm.link_company();
UPDATE crm.leads SET company=company WHERE company_id IS NULL AND nullif(btrim(company),'') IS NOT NULL;
INSERT INTO crm.schema_versions(version) VALUES ('006_companies') ON CONFLICT DO NOTHING;
COMMIT;
