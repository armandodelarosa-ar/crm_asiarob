import pg from 'pg'
import { readFile } from 'node:fs/promises'
import { randomBytes, scrypt } from 'node:crypto'
import { promisify } from 'node:util'

export const derive = promisify(scrypt)
export function connect(database='crm_asiarob',runtime=database==='crm_asiarob' && !process.env.CRM_LOCAL_KEY) {
  if (!(process.env.CRM_LOCAL_KEY||process.env.CRM_RUNTIME_KEY) || !/^(postgres|crm_asiarob|crm_test_[a-f0-9]{12})$/.test(database))
    throw Error('Utiliza scripts/dev-db.ps1')
  return new pg.Pool({database, user:runtime?'crm_runtime':'crm_local', host:'127.0.0.1', port:Number(process.env.CRM_LOCAL_PORT || 56839),
    password:runtime?process.env.CRM_RUNTIME_KEY:process.env.CRM_LOCAL_KEY, max:4, connectionTimeoutMillis:3000,
    options:'-c timezone=America/Mexico_City -c statement_timeout=5000'})
}

export async function provision(db,id,password) {
  const salt=randomBytes(16).toString('hex')
  const hash=await derive(password,salt,64)
  await db.query('INSERT INTO crm.accounts VALUES($1,$2,$3) ON CONFLICT(user_id) DO UPDATE SET salt=$2,digest=$3',
    [id,salt,hash.toString('hex')])
}

export async function migrate(db) {
  for(const name of ['001_crm','002_catalogs','003_access','004_share_percentage','005_coordinator','006_companies','007_user_email']){
    await db.query(await readFile(new URL('../db/'+name+'.sql',import.meta.url),'utf8'))
  }
}
export async function grants(db){
  await db.query(`GRANT USAGE ON SCHEMA crm TO crm_runtime;
    GRANT SELECT ON ALL TABLES IN SCHEMA crm TO crm_runtime;
    GRANT INSERT, UPDATE ON crm.companies,crm.users,crm.teams,crm.accounts,crm.leads,crm.tasks,crm.deals,
      crm.settings,crm.collaborators TO crm_runtime;
    GRANT INSERT ON crm.interactions,crm.campaigns,crm.management TO crm_runtime;
    GRANT USAGE ON ALL SEQUENCES IN SCHEMA crm TO crm_runtime`)
}
