import { connect, grants, migrate, provision } from './db.js'
import { randomBytes } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
const admin=connect('postgres')
const db=connect()
try {
  if (!(await admin.query("SELECT FROM pg_database WHERE datname='crm_asiarob'")).rowCount)
    await admin.query('CREATE DATABASE crm_asiarob')
  await migrate(db)
  if (!(await db.query("select from pg_roles where rolname='crm_runtime'")).rowCount){
    const secret=randomBytes(32).toString('hex')
    await writeFile(join(process.env.LOCALAPPDATA,'AsiaRobotica-CRM16','runtime.key'),secret,{flag:'wx'})
    // PostgreSQL no acepta parámetros en CREATE ROLE. Solo se interpola hexadecimal generado localmente.
    await db.query("CREATE ROLE crm_runtime LOGIN PASSWORD '"+secret+"'")
  }
  await grants(db)
  if (!(await db.query('SELECT FROM crm.accounts')).rowCount){
    const password=randomBytes(24).toString('base64url')
    await writeFile(join(process.env.LOCALAPPDATA,'AsiaRobotica-CRM16','inicio.txt'),
      'Administrador\n'+password+'\n',{flag:'wx'})
    await db.query("INSERT INTO crm.users(id,name,role) VALUES('admin','Administrador','Sistemas') ON CONFLICT DO NOTHING")
    await provision(db,'admin',password)
  }
  console.log('CRM local listo', (await db.query('SHOW server_version')).rows)
} finally {await admin.end(); await db.end()}