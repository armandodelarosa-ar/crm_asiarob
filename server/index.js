import { join } from 'node:path'
import { connect } from './db.js'
import { createApi } from './api.js'
import { loadCalendar, runSyncCommand } from './calendar.js'
const pool=connect()
pool.on('error',()=>console.error('Conexión interrumpida'))
const calendar=await loadCalendar(pool,process.env.CRM_GOOGLE_KEY ??
  join(process.env.LOCALAPPDATA ?? '','AsiaRobotica-CRM16','google-key.json'))
if(process.argv.includes('--calendar-sync')){
  try { await runSyncCommand(calendar) } finally { await pool.end() }
} else {
  const server=createApi(pool,undefined,calendar)
  server.listen(3100,'127.0.0.1',()=>console.log('CRM local en 127.0.0.1:3100'))
  for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>server.close(()=>pool.end()))
}