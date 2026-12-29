import { isSalesRep } from '../src/lib/roles.js'
import { randomUUID } from 'node:crypto'
import { provision } from './db.js'
import { audience } from '../src/lib/sales.js'
import { buildLead, exceptionValid, EMAIL_RE, shareUnits } from '../src/lib/person.js'

export function check(ok,status=400,publicMessage){
  if(!ok) throw Object.assign(Error(),{status,publicMessage})
}
function required(x){
  check(typeof x==='string' && x.trim())
  return x.trim()
}
function amount(n){
  check(n!=='' && Number.isFinite(+n) && +n>=0)
  return +n
}

export async function write(q,s,method,path,b){
  const {me,users,leads,deals}=s
  const [,resource,key,action]=path.split('/')
  const id=key||randomUUID()
  const route=method+' /'+resource+(key?'/:id':'')+(action?'/'+action:'')
  check(path.split('/').length<=4,404)
  const admin=me.role==='Sistemas'
  const sales=admin||['Gerencia','Coordinación','Asesor'].includes(me.role)
  const owner=name=>{
    if(!name) return null
    const user=users.find(u=>u.name===name && u.active && isSalesRep(u))
    check(user,400,'Selecciona un asesor o coordinador activo')
    return user.id
  }
  const linked=resource==='deals'?deals.find(d=>d.id===key)?.lead:
    resource==='tasks' && key?leads.find(l=>l.tareas.some(t=>t.id===key))?.id:null
  const lead=leads.find(l=>l.id===(resource==='leads'?key:b.lead??linked))
  const task=lead?.tareas.find(t=>t.id===key)
  const db={query:q}
  switch(route){
    case 'POST /companies':
    case 'PATCH /companies/:id': {
      check(key ? admin || me.role==='Gerencia' : sales,403)
      const name=required(b.name).replace(/\s+/g,' ')
      check(!(await q('select id from crm.companies where lower(name)=lower($1) and id<>$2',[name,id])).length,
        409,'Ya existe una empresa con ese nombre')
      if(key){
        check(s.companies.some(c=>c.id===id),404)
        await q('update crm.companies set name=$1 where id=$2',[name,id])
        await q('update crm.leads set company=$1 where company_id=$2',[name,id])
      } else await q('insert into crm.companies(id,name,created_by) values($1,$2,$3)',[id,name,me.id])
      break
    }
    case 'POST /users':
    case 'PATCH /users/:id': {
      check(admin,403)
      const old=users.find(u=>u.id===key)
      check(!key || old,404)
      const role=old?.role??b.role
      const roles=['Asesor','Coordinación','Gerencia','Mercadotecnia','Sistemas']
      check(roles.includes(role) && !roles.includes(b.name))
      const active=b.active??old?.active??true
      check(typeof active==='boolean' && (id!==me.id||active))
      const email = b.email === undefined ? old?.email ?? '' : String(b.email).trim()
      check(!email || EMAIL_RE.test(email), 400, 'Escribe un correo válido')
      const coordinatorId = b.coordinatorId === undefined ? old?.coordinatorId ?? null : b.coordinatorId
      if (coordinatorId !== null && coordinatorId !== '') {
        check(role === 'Asesor' && users.some(u => u.id === coordinatorId && u.active && u.role === 'Coordinación'),
          400, 'Selecciona un coordinador activo para el asesor')
      }
      if (role === 'Coordinación' && !active) {
        await q('update crm.users set coordinator_id=null where coordinator_id=$1',[id])
      }
      const [team]=await q('insert into crm.teams(name) values($1) on conflict(name) do update set name=excluded.name returning id',[required(b.team??old?.team)])
      if(old) await q('update crm.users set team_id=$1,active=$2,coordinator_id=$3,google_email=$4 where id=$5',[team.id,active,coordinatorId || null,email || null,id])
      else await q('insert into crm.users(id,name,role,team_id,active,monthly_goal,weekly_goal,coordinator_id,google_email) values($1,$2,$3,$4,$5,0,0,$6,$7)',[id,required(b.name),role,team.id,active,coordinatorId || null,email || null])
      if(!old || b.password){
        check(typeof b.password==='string' && b.password.length>=12 && b.password.length<=256,400,'Usa una contraseña de 12 a 256 caracteres')
        await provision(db,id,b.password)
      }
      break
    }
    case 'PUT /settings':
      check(admin,403)
      await q(`insert into crm.settings(sender,line,extra,show_source) values($1,$2,$3,$4)
       on conflict(singleton) do update set sender=$1,line=$2,extra=$3,show_source=$4`,
       [b.sender,b.line,b.extra??'',!!b.showSource])
      break
    case 'PUT /goals':
      check(admin||me.role==='Gerencia',403)
      check(Array.isArray(b.goals))
      for(const g of b.goals){
        check(users.some(u=>u.id===g.id && isSalesRep(u)))
        await q('update crm.users set monthly_goal=$1,weekly_goal=$2 where id=$3',[amount(g.goal),amount(g.week),g.id])
      }
      break
    case 'POST /campaigns':
      check(admin||['Mercadotecnia','Gerencia','Coordinación'].includes(me.role),403)
      check(['Leads','Clientes','Corte CNC','Grabado CNC','Todos'].includes(b.segment))
      await q('insert into crm.campaigns values($1,$2,$3,$4,$5,current_date)',
        [id,required(b.subject),required(b.body),b.segment,audience(leads,deals,b.segment).length])
      break
    case 'POST /leads': {
      check(sales,403)
      required(b.nombres)
      required(b.apellidos)
      const l=buildLead({...b,apellidos:b.apellidos??''},id)
      check(l.telKey && (!l.email||EMAIL_RE.test(l.email)))
      const found=(await q('select id from crm.leads where phone_key=$1',[l.telKey])).map(x=>x.id)
      if(found.length){
        const ex=l.excepcion
        check(ex?.motivo?.trim() && Array.isArray(ex.con) && new Set(ex.con).size===found.length &&
          exceptionValid(l,l.telKey,found),409,'Celular registrado. Verifica coincidencias y justificación.')
      }
      await q(`insert into crm.leads(id,first_names,last_names,company,email,phone,phone_key,duplicate_exception,
        extra,channel,initiative,interest,other_interest,origin,status,owner_id)
        values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
        [id,l.nombres,l.apellidos,l.empresa,l.email,l.celular,l.telKey,found.length?l.excepcion:null,l.extra,
          l.canal,l.iniciativa,l.interes,l.interesOtro,l.origen||null,l.estatus,
          isSalesRep(me) ? me.id : owner(l.responsable)])
      break
    }
    case 'PATCH /leads/:id': {
      check(sales && lead,403)
      check(!b.email||EMAIL_RE.test(b.email))
      const company=b.companyId==null ? null : s.companies.find(c=>c.id===b.companyId)
      check(b.companyId==null || company,404)
      const name=b.companyId===undefined ? b.empresa??lead.empresa : company?.name??''
      await q('update crm.leads set email=$1,company=$2,opt_out=$3 where id=$4',
        [b.email??lead.email,name,b.optOut??lead.optOut,id])
      break
    }
    case 'POST /leads/:id/management': {
      check(sales && lead && (me.role!=='Asesor'||lead.responsable===me.name),403)
      if(b.tipo==='Compartido'){
        const names = [...new Set(Array.isArray(b.con) ? b.con : [b.con])]
        check(names.length && names.every(name => typeof name==='string' && name.trim() && name!==lead.responsable))
        const changes = names.map(name => {
          const target = owner(name)
          const existing = lead.colaboradores.includes(name)
          const previous = existing ? lead.porcentajes[name] : null
          // Las versiones anteriores del cliente no envían porcentajes.
          const units = b.porcentajes === undefined ? shareUnits(previous) : shareUnits(b.porcentajes?.[name])
          check(b.porcentajes === undefined || units !== null,400,'Indica porcentajes de 0 a 100 con hasta dos decimales.')
          return {target,existing,previous,units}
        })
        const unchanged = lead.colaboradores.filter(name => !names.includes(name))
        const total = unchanged.reduce((sum,name)=>sum+(shareUnits(lead.porcentajes[name])??0),0)
          + changes.reduce((sum,item)=>sum+(item.units??0),0)
        check(total<=10000,400,'El reparto del contacto supera el 100 %.')
        for(const {target,existing,previous,units} of changes){
          if(existing && shareUnits(previous)===units) continue
          const percentage = units===null ? null : units/100
          await q(`INSERT INTO crm.collaborators(lead_id,user_id,active,share_percentage)
            VALUES ($1,$2,true,$3) ON CONFLICT (lead_id,user_id)
            DO UPDATE SET active=true,share_percentage=excluded.share_percentage`,[id,target,percentage])
          await q(`INSERT INTO crm.management(lead_id,actor,target,kind,previous,reason)
            VALUES ($1,$2,$3,$4,$5,$6)`,[id,me.id,target,existing?'Porcentaje actualizado':'Compartido',
            previous==null?'':previous+' %',percentage==null?'':percentage+' %'])
        }
        break
      }
      check(typeof b.con==='string' && ['Retirado','Reasignado'].includes(b.tipo))
      const target=owner(b.con)
      check(target && b.con!==lead.responsable)
      if(b.tipo==='Reasignado'){
        required(b.motivo)
        await q('update crm.leads set owner_id=$1 where id=$2',[target,id])
      }
      await q('update crm.collaborators set active=false where lead_id=$1 and user_id=$2',[id,target])
      await q('insert into crm.management(lead_id,actor,target,kind,previous,reason) values($1,$2,$3,$4,$5,$6)',
        [id,me.id,target,b.tipo,lead.responsable||'Sin asignar',b.motivo??''])
      break
    }
    case 'POST /deals':
    case 'PATCH /deals/:id': {
      const old=deals.find(d=>d.id===key)
      check(sales && lead && (!key || old?.lead===lead.id),403)
      const v={...old,...b}
      const values=[id,lead.id,owner(v.owner),required(v.title),required(v.stage),amount(v.amount),v.due||null,v.reason??'']
      if(key) await q(`update crm.deals set owner_id=$3,title=$4,stage=$5,amount=$6,due=$7,reason=$8,
        closed=case when $5 in ('Ganada','Perdida') then coalesce(closed,current_date) end where id=$1 and lead_id=$2`,values)
      else await q(`insert into crm.deals values($1,$2,$3,$4,$5,$6,$7,
        case when $5 in ('Ganada','Perdida') then current_date end,$8)`,values)
      if(v.stage==='Ganada') await q('update crm.leads set owner_id=coalesce(owner_id,$1) where id=$2',[values[2],lead.id])
      break
    }
    case 'POST /tasks':
    case 'PATCH /tasks/:id': {
      check(sales && lead && (!key||task),403)
      const v={...task,...b}
      const values=[id,lead.id,v.deal||null,owner(v.owner??lead.responsable),required(v.accion),required(v.fechaHora)]
      if(key) await q('update crm.tasks set deal_id=$3,owner_id=$4,action=$5,due_at=$6 where id=$1 and lead_id=$2',values)
      else await q('insert into crm.tasks(id,lead_id,deal_id,owner_id,action,due_at) values($1,$2,$3,$4,$5,$6)',values)
      break
    }
    case 'POST /tasks/:id/complete':
      check(sales && lead,403)
      check(task,409)
      await q('update crm.tasks set completed_at=now() where id=$1',[key])
      await q(`insert into crm.interactions(id,lead_id,deal_id,completed_task_id,author_id,kind,note,occurred_on)
       values($1,$2,$3,$4,$5,'Actividad completada',$6,current_date)`,
       [randomUUID(),lead.id,task.deal||null,key,me.id,task.accion+' · '+required(b.reason)])
      break
    case 'POST /interactions':
      check(sales && lead,403)
      check(s.catalogs.interactionTypes.includes(b.tipo))
      await q(`insert into crm.interactions(id,lead_id,deal_id,author_id,kind,channel,direction,note,interest,other_interest,occurred_on)
        values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,coalesce($11::date,current_date))`,
        [id,lead.id,b.deal||null,me.id,b.tipo,b.canal,b.direction,required(b.nota),b.interes,b.interesOtro,b.fecha])
      break
    default: check(false,404)
  }
  return id
}
