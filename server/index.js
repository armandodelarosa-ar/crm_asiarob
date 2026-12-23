import { connect } from './db.js'
import { createApi } from './api.js'
const pool=connect()
pool.on('error',()=>console.error('Conexión interrumpida'))
const server=createApi(pool)
server.listen(3100,'127.0.0.1',()=>console.log('CRM local en 127.0.0.1:3100'))
for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>server.close(()=>pool.end()))