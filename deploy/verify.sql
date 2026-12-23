BEGIN READ ONLY;
DO $$
BEGIN
  IF current_database() <> 'crm_asiarob'
    OR (SELECT count(*) FROM information_schema.tables WHERE table_schema='crm' AND table_type='BASE TABLE') <> 16
    OR (SELECT count(*) FROM crm.statuses) <> 3
    OR (SELECT count(*) FROM crm.origins) <> 4
    OR (SELECT count(*) FROM crm.interaction_types) <> 5
    OR (SELECT count(*) FROM crm.stages) <> 5
    OR (SELECT count(*) FROM crm.users) <> 1
    OR (SELECT count(*) FROM crm.accounts) <> 1
    OR NOT EXISTS (SELECT FROM crm.users u JOIN crm.accounts a ON u.id=a.user_id
      WHERE u.name='Administrador' AND u.active AND u.role='Sistemas')
    OR EXISTS (SELECT FROM crm.leads) OR EXISTS (SELECT FROM crm.deals)
    OR EXISTS (SELECT FROM crm.tasks) OR EXISTS (SELECT FROM crm.interactions)
    OR EXISTS (SELECT FROM crm.campaigns) OR EXISTS (SELECT FROM crm.teams)
    OR EXISTS (SELECT FROM crm.management) OR EXISTS (SELECT FROM crm.collaborators)
    OR EXISTS (SELECT FROM crm.settings)
  THEN RAISE EXCEPTION 'Contenido inicial del CRM inesperado';
  END IF;
END $$;
COMMIT;
