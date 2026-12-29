import { readFile } from 'node:fs/promises'
import pg from 'pg'
import { createApi } from './api.js'
import { loadCalendar, runSyncCommand } from './calendar.js'

const read = async file => (await readFile('/run/asiarob-crm/'+file,'utf8')).trim()
const pool = new pg.Pool({
  host:await read('host'), port:5432, database:'crm_asiarob', user:'crm_runtime',
  password:await read('runtime'), max:5, connectionTimeoutMillis:5000,
  options:'-c timezone=America/Mexico_City -c statement_timeout=10000'
})
pool.on('error',()=>console.error('Conexión interrumpida'))
try {
  const {rowCount}=await pool.query(`SELECT FROM crm.accounts
    WHERE current_database()='crm_asiarob' AND current_user='crm_runtime' LIMIT 1`)
  if(!rowCount) throw Error()
  if(process.argv.includes('--check')){
    await pool.query('SELECT share_percentage FROM crm.collaborators LIMIT 0')
    await pool.end()
    console.log('Conexión CRM verificada')
  } else {
    const calendar=await loadCalendar(pool,process.env.CRM_GOOGLE_KEY ??
      '/home/berny/.config/asiarob-crm/google-key.json')
    if(process.argv.includes('--calendar-sync')){
      await runSyncCommand(calendar)
      await pool.end()
    } else {
      const server=createApi(pool,'ventascrm.desarrollotecnologicoar.com',calendar)
      server.listen(13101,'127.0.0.1')
      for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>server.close(()=>pool.end()))
    }
  }
} catch(e){
  console.error('No se pudo iniciar la API del CRM',e.code??e.name)
  process.exit(1)
}
