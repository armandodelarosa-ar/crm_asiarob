import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApi } from './api.js'

test('salud y protección de rutas sin acceso a PostgreSQL', async t=>{
 const server=createApi({}).listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 const base='http://127.0.0.1:'+server.address().port
 assert.equal((await fetch(base+'/health')).status,200)
 for(const method of ['GET','POST','PATCH','DELETE'])
   assert.equal((await fetch(base+'/api/leads',{method})).status,401)
 assert.equal((await fetch(base+'/api/login',{method:'POST',headers:{Origin:'https://invalid.example'}})).status,403)
})