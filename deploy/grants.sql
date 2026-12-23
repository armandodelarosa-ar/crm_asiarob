BEGIN;
SET LOCAL ROLE crm_owner;
GRANT USAGE ON SCHEMA crm TO crm_runtime;
GRANT SELECT ON ALL TABLES IN SCHEMA crm TO crm_runtime;
GRANT INSERT, UPDATE ON crm.companies,crm.users,crm.teams,crm.accounts,crm.leads,crm.tasks,crm.deals,
  crm.settings,crm.collaborators TO crm_runtime;
GRANT INSERT ON crm.interactions,crm.campaigns,crm.management TO crm_runtime;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA crm TO crm_runtime;
COMMIT;
