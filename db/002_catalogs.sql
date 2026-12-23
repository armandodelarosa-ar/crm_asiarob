BEGIN;
SET LOCAL lock_timeout = '3s';
DO $guard$
BEGIN
  IF NOT EXISTS (SELECT FROM crm.schema_versions WHERE version='001_crm') THEN
    RAISE EXCEPTION 'Falta 001_crm';
  END IF;
END
$guard$;
INSERT INTO crm.statuses VALUES ('Nuevo'),('Contactado'),('Calificado') ON CONFLICT(name) DO NOTHING;
INSERT INTO crm.origins VALUES ('Sitio web'),('Expo Manufactura'),('Referido'),('LinkedIn') ON CONFLICT(name) DO NOTHING;
INSERT INTO crm.interaction_types VALUES ('Llamada'),('Correo'),('Reunión'),('Mensaje'),('Actividad completada') ON CONFLICT(name) DO NOTHING;
INSERT INTO crm.stages VALUES
  ('Exploración',1,false),('Propuesta',2,false),('Negociación',3,false),
  ('Ganada',4,true),('Perdida',5,true)
ON CONFLICT(name) DO NOTHING;
COMMIT;
