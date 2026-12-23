import pg from 'pg'
import { readFile } from 'node:fs/promises'
import { provision } from './db.js'
import { createApi } from './api.js'

const setup = process.argv[2] === 'init'
const pool = new pg.Pool({
  password: (await readFile(process.env.CRM_PASSWORD_FILE || '/run/secrets/runtime','utf8')).trim(),
  options:'-c timezone=America/Mexico_City -c statement_timeout=10000',
  connectionTimeoutMillis:5000, max:5
})
pool.on('error',()=>console.error('Conexión interrumpida'))
try {
  const {rows:[db]}=await pool.query('SELECT current_database() db, current_user usr')
  if(db.db!=='crm_asiarob'||db.usr!=='crm_runtime') throw Error()
  if(setup){
    let password=''
    process.stdin.setEncoding('utf8')
    for await (const part of process.stdin) password+=part
    if(password.length<12 || password.length>256) throw Error()
    const client=await pool.connect()
    try {
      await client.query('BEGIN')
      if((await client.query('SELECT FROM crm.accounts LIMIT 1')).rowCount) throw Error()
      await client.query("INSERT INTO crm.users(id,name,role) VALUES('admin','Administrador','Sistemas')")
      await provision(client,'admin',password)
      await client.query('COMMIT')
    } catch(e){await client.query('ROLLBACK'); throw e}
    finally {client.release()}
    await pool.end()
  } else {
    if(!(await pool.query('SELECT FROM crm.accounts LIMIT 1')).rowCount) throw Error()
    const server=createApi(pool,'ventascrm.desarrollotecnologicoar.com')
    server.listen(3100,'0.0.0.0')
    for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>server.close(()=>pool.end()))
  }
} catch(e){
  console.error('Error de inicio CRM',e.code??e.name)
  process.exit(1)
}
