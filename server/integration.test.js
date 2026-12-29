import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomBytes,generateKeyPairSync } from 'node:crypto'
import { connect,grants,migrate,provision } from './db.js'
import { createApi } from './api.js'
import { createCalendar } from './calendar.js'

test('CRM en PostgreSQL 16 local',async t=>{
 const name='crm_test_'+randomBytes(6).toString('hex')
 const admin=connect('postgres')
 // Crear y retirar la base temporal puede tardar más que una consulta de la API.
 admin.options.options+=' -c statement_timeout=60000'
 await admin.query('create database '+name)
 const db=connect(name)
 const runtime=connect(name,true)
 const synced=[]
 const server=createApi(runtime,undefined,{sync:(...args)=>synced.push(args)}).listen(0,'127.0.0.1')
 t.after(async()=>{
   await new Promise(r=>server.close(r))
   await runtime.end()
   await db.end()
   await admin.query('drop database '+name)
   await admin.end()
 })
 await once(server,'listening')
 await migrate(db)
 await grants(db)
 assert.match((await db.query('show server_version')).rows[0].server_version,/^16\./)
 const password=randomBytes(18).toString('hex')
 await db.query("insert into crm.users(id,name,role) values('a','Admin','Sistemas')")
 await provision(db,'a',password)
 let token
 async function call(method,url,body,status=200){
   const res=await fetch('http://127.0.0.1:'+server.address().port+'/api/'+url,{
    method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)})
   const text=await res.text()
   assert.equal(res.status,status,method+' '+url+' '+res.status)
   return text && JSON.parse(text)
 }
 const post=(url,b,status)=>call('POST',url,b,status)
 const login=async name=>(await post('login',{name,password})).token
 await post('login',{name:'Admin',password:'wrong'},401)
 token=await login('Admin')
 const root=token
 const advisor=(await post('users',{name:'Ana',team:'Centro',role:'Asesor',password})).id
 await post('users',{name:'Luis',team:'Sur',role:'Asesor',password})
 await post('users',{name:'Elena',team:'Sur',role:'Asesor',password})
 await post('users',{name:'Mar',team:'Sur',role:'Mercadotecnia',password})
 await call('PATCH','users/'+advisor,{email:'no-es-correo'},400)
 await call('PATCH','users/'+advisor,{email:' ana@test.com '})
 await call('PATCH','users/'+advisor,{team:'Centro'})
 assert.equal((await call('GET','users/'+advisor)).email,'ana@test.com')
 await call('PUT','settings',{sender:'test@example.com',line:'Centro',showSource:true})
 await call('PUT','goals',{goals:[{id:advisor,week:50,goal:200}]})
 const data={nombres:"O'Connor",apellidos:'Test',celular:'5512345678',responsable:'Ana',email:'a@example.com'}
 const lead=(await post('leads',data)).id
 await post('leads',data,409)
 const other=(await post('leads',{...data,celular:'5587654321',responsable:'Luis'})).id
 await call('PATCH','leads/'+other,{optOut:true})
 token=await login('Ana')
 assert.equal((await call('GET','leads')).length,1)
 await call('PATCH','leads/'+other,{empresa:'X'},403)
 await call('PUT','settings',{},403)
 await post('users',{},403)
 const manage='leads/'+lead+'/management'
 const share=con=>({tipo:'Compartido',con})
 await post(manage,share(['Luis','Ana']),400)
 await post(manage,share(['Luis','Mar']),400)
 assert.deepEqual((await call('GET','leads/'+lead)).colaboradores,[])
 await post(manage,share(['Luis','Elena','Luis']))
 await post(manage,share('Luis'))
 const shared=await call('GET','leads/'+lead)
 assert.deepEqual(shared.colaboradores.sort(),['Elena','Luis'])
 assert.equal(shared.gestion.length,2)
 assert.equal(shared.responsable,'Ana')
 assert.deepEqual(shared.porcentajes,{Elena:null,Luis:null})
 const split=porcentajes=>({...share(Object.keys(porcentajes)),porcentajes})
 await post(manage,split({Luis:30.25,Elena:69.75}))
 for(const Luis of [-1,101,0.001,30.26,null,'']){
   await post(manage,split({Luis}),400)
 }
 assert.deepEqual((await call('GET','leads/'+lead)).porcentajes,{Luis:30.25,Elena:69.75})
 const anaToken=token
 token=await login('Elena')
 await post(manage,split({Luis:10}),403)
 assert.equal((await call('GET','leads/'+lead)).id,lead)
 await post(manage,share('Luis'),403)
 const elenaToken=token
 token=anaToken
 await post(manage,{tipo:'Retirado',con:'Elena'})
 token=elenaToken
 await call('GET','leads/'+lead,undefined,404)
 token=anaToken
 await post(manage,split({Elena:40,Luis:30.25}))
 assert.equal((await call('GET','leads/'+lead)).gestion.length,6)
 const deal=(await post('deals',{lead,title:'CNC',owner:'Ana',stage:'Propuesta',amount:150})).id
 await call('PATCH','deals/'+deal,{lead,stage:'Ganada'})
 const task=(await post('tasks',{lead,deal,accion:'Llamar',fechaHora:'2026-12-22T09:30'})).id
 await call('PATCH','tasks/'+task,{lead,accion:'Confirmar'})
 await post('interactions',{lead,deal,tipo:'Mensaje',nota:'Prueba'})
 await post('tasks/'+task+'/complete',{lead,reason:''},400)
 assert.equal((await call('GET','tasks')).length,1)
 await post('tasks/'+task+'/complete',{lead,reason:'Hecho'})
 await post('tasks/'+task+'/complete',{lead,reason:'Hecho'},409)
 assert.deepEqual(synced,[[task,undefined],[task,'Ana'],[task,'Ana']])
 const events=[]
 const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048,
   privateKeyEncoding:{type:'pkcs8',format:'pem'},publicKeyEncoding:{type:'spki',format:'pem'}})
 const calendar=createCalendar(runtime,{client_email:'crm@test',private_key:privateKey},
   async(url,options)=>{
     if(options.headers) events.push(JSON.parse(options.body))
     return Response.json({access_token:'x'})
   })
 assert.equal(await calendar.sync(task,'Ana'),true)
 assert.equal(events.length,1)
 assert.equal(events[0].summary,"✅ Confirmar · O'Connor Test")
 assert.equal(events[0].start.dateTime,'2026-12-22T09:30:00')
 assert.equal(events[0].end.dateTime,'2026-12-22T10:00:00')
 token=await login('Mar')
 await post('leads',data,403)
 const campaign=await post('campaigns',{subject:'Prueba',body:'Contenido',segment:'Todos'})
 assert.equal(campaign.state.campaigns[0].count,0)
 token=root
 await call('PATCH','leads/'+lead,{empresa:' Taller   Norte '})
 await call('PATCH','leads/'+other,{empresa:'taller norte'})
 const companies=await call('GET','companies')
 assert.equal(companies.length,1)
 const companyId=companies[0].id
 await post('companies',{name:'Taller Norte'},409)
 await call('PATCH','companies/'+companyId,{name:'Taller Central'})
 assert.ok((await call('GET','leads')).every(l=>l.companyId===companyId && l.empresa==='Taller Central'))
 await call('PATCH','leads/'+other,{companyId:null})
 assert.equal((await call('GET','leads/'+other)).companyId,null)
 token=await login('Ana')
 await call('PATCH','companies/'+companyId,{name:'Cambio'},403)
 await call('PATCH','leads/'+other,{companyId},403)
 token=root
 await migrate(db)
 const state=await call('GET','bootstrap')
 assert.equal(state.leads.length,2)
 assert.equal(state.catalogs.stages.length,5)
 const detail=await call('GET','leads/'+lead)
 assert.equal(detail.interacciones.length,2)
 assert.equal(detail.tareas.length,0)
 assert.deepEqual(detail.colaboradores.sort(),['Elena','Luis'])
 assert.deepEqual(detail.porcentajes,{Luis:30.25,Elena:40})
 assert.equal(state.deals[0].stage,'Ganada')
 assert.equal(state.users.find(u=>u.id===advisor).goal,200)
 await call('GET','leads?limit=101',undefined,400)
 await t.test('React en Edge',async()=>{const {browserTest}=await import('./browser.js');await browserTest(server.address().port,password)})
 const coordinatorId=(await post('users',{name:'Clara',team:'Centro',role:'Coordinación',password})).id
 const patchUser=(id,body,status=200)=>call('PATCH','users/'+id,body,status)
 await patchUser(advisor,{coordinatorId:advisor},400)
 await patchUser(coordinatorId,{coordinatorId},400)
 await patchUser(advisor,{coordinatorId})
 const second=await post('users',{name:'Pablo',team:'Sur',role:'Asesor',password,coordinatorId})
 const reports=async()=>(await call('GET','bootstrap')).users.filter(u=>u.coordinatorId===coordinatorId).map(u=>u.name)
 assert.deepEqual(await reports(),['Ana','Pablo'])
 await patchUser(second.id,{coordinatorId:''})
 assert.deepEqual(await reports(),['Ana'])
 for (const [name,celular] of [['Clara','5523456789'],['Ana','5534567890']]) {
   token=await login(name)
   const created=await post('leads',{...data,celular,responsable:'Luis'})
   await patchUser(advisor,{coordinatorId:null},403)
   assert.equal((await call('GET','leads/'+created.id)).responsable,name)
 }
 token=root
 await patchUser(coordinatorId,{active:false})
 assert.deepEqual(await reports(),[])
 await patchUser(advisor,{coordinatorId},400)
 await post('logout',{},204)
 await call('GET','bootstrap',undefined,401)
})
