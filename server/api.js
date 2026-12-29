import express from 'express'
import { createServer } from 'node:http'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { derive } from './db.js'
import { snapshot } from './read.js'
import { write, check } from './write.js'

export function createApi(pool, productionHost, calendar) {
  const app=express()
  const sessions=new Map()
  const attempts=new Map()
  app.disable('x-powered-by')
  if(productionHost) app.set('trust proxy',1)
  app.use((req,res,next)=>{
    res.set('Cache-Control','no-store')
    if(productionHost){
      if(req.hostname!==productionHost || (req.headers.origin && req.headers.origin!=='https://'+productionHost))
        return res.sendStatus(403)
      return next()
    }
    if(!['localhost','127.0.0.1'].includes(req.hostname)) return res.sendStatus(403)
    if(req.headers.origin && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.origin)) return res.sendStatus(403)
    next()
  })
  app.use(express.json({limit:'64kb'}))
  app.get('/health',(_,res)=>res.json({api:'ok'}))
  app.post('/api/login',async(req,res)=>{
    const {name,password}=req.body??{}
    check(typeof name==='string' && typeof password==='string' && password.length<=256)
    const ip=req.ip
    const bucket=attempts.get(ip)??{count:0,until:0}
    if(bucket.until<Date.now()) Object.assign(bucket,{count:0,until:Date.now()+60000})
    attempts.set(ip,bucket)
    check(++bucket.count<=15,429)
    const {rows:[row]}=await pool.query(`select u.id,a.salt,a.digest from crm.accounts a
      join crm.users u on u.id=a.user_id where active and lower(name)=lower($1)`,[name.trim()])
    const hash=await derive(password,row?.salt??'missing',64)
    check(row && timingSafeEqual(hash,Buffer.from(row.digest,'hex')),401)
    attempts.delete(ip)
    const token=randomBytes(32).toString('hex')
    for(const [key,s] of sessions) if(s.until<=Date.now()) sessions.delete(key)
    sessions.set(token,{id:row.id,until:Date.now()+8*3600000})
    res.json({token})
  })
  app.use('/api',async(req,res)=>{
    const token=req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
    const session=sessions.get(token)
    check(session?.until>Date.now(),401)
    if(req.path==='/logout' && req.method==='POST'){
      sessions.delete(token)
      return res.sendStatus(204)
    }
    const client=await pool.connect()
    const q=async(sql,args)=>(await client.query(sql,args)).rows
    try {
      const read=req.method==='GET'
      await q(read?'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY':'BEGIN')
      if(!read) await q('SELECT pg_advisory_xact_lock(56839)')
      const [me]=await q('select id,name,role from crm.users where id=$1 and active',[session.id])
      check(me,401)
      const state=await snapshot(q,me)
      let result
      if(read){
        const [,key,id,sub,tail]=req.path.split('/')
        check(!tail,404)
        if(key==='bootstrap' && !id) result=state
        else if(key==='settings' && !id) result=state.config
        else if(['leads','companies','deals','users','campaigns','catalogs','tasks','interactions'].includes(key)){
          let list=state[key]
          if(!list) list=state.leads.flatMap(l=>l[key==='tasks'?'tareas':'interacciones'].map(x=>({...x,lead:l.id})))
          if(id){
            check(Array.isArray(list),404)
            result=list.find(x=>x.id===id)
            if(sub && key==='leads') result=result?.[sub==='tasks'?'tareas':sub==='interactions'?'interacciones':'']
          } else if(key==='leads'){
            const {limit='25',offset='0'}=req.query
            check(/^[1-9]\d{0,2}$/.test(limit)&&+limit<=100&&/^\d{1,7}$/.test(offset))
            result=list.slice(+offset,+offset + +limit)
          } else result=list
        }
        check(result!=null,404)
      } else {
        check(req.body && typeof req.body==='object' && !Array.isArray(req.body))
        const id=await write(q,state,req.method,req.path,req.body)
        result={id,state:await snapshot(q,me)}
      }
      await q('COMMIT')
      if(calendar && !read && req.path.startsWith('/tasks'))
        calendar.sync(result.id,state.leads.flatMap(l=>l.tareas).find(t=>t.id===result.id)?.owner)
      if(!read && req.path.startsWith('/users/') && (req.body.password||req.body.active===false))
        for(const [key,s] of sessions) if(s.id===result.id) sessions.delete(key)
      res.json(result)
    } catch(err){await q('ROLLBACK'); throw err}
    finally {client.release()}
  })
  app.use((err,req,res,next)=>{
    const code=err.status??(err.code==='23505'?409:/^(22|23)/.test(err.code)?400:503)
    if(code===503) console.error('Error de API',err.code??err.name)
    res.status(code).json({error:err.publicMessage??({400:'Datos inválidos',401:'Sesión o credenciales inválidas',
      403:'Tu perfil no permite esta operación',404:'Registro no disponible',409:'Conflicto de datos. Actualiza la vista.',
      429:'Espera un minuto antes de reintentar'})[code]??'CRM no disponible'})
  })
  return createServer(app)
}
