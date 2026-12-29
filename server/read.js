export async function snapshot(q, me) {
  const users = await q(`select u.id,u.name,u.role,u.active,coalesce(u.google_email,'') email,coalesce(t.name,'') team,
    u.coordinator_id "coordinatorId",coalesce(monthly_goal,0)::float8 goal,coalesce(weekly_goal,0)::float8 week
    from crm.users u left join crm.teams t on t.id=u.team_id order by u.name`)
  const [catalogs] = await q(`select
    array(select name from crm.statuses order by case name when 'Nuevo' then 1 when 'Contactado' then 2 else 3 end) statuses,
    array(select name from crm.origins order by name) origins,
    array(select name from crm.interaction_types where name<>'Actividad completada' order by name) "interactionTypes",
    array(select name from crm.stages order by position) stages`)
  const leads = await q(`select l.id,coalesce(legacy_name,concat_ws(' ',first_names,last_names)) nombre,
    first_names nombres,last_names apellidos,l.company_id "companyId",coalesce(company,'') empresa,email,opt_out "optOut",phone celular,phone_key "telKey",
    duplicate_exception excepcion,extra,channel canal,initiative iniciativa,interest interes,other_interest "interesOtro",
    coalesce(origin,'') origen,status estatus,coalesce(u.name,'') responsable,
    coalesce((select jsonb_object_agg(a.name,c.share_percentage) from crm.collaborators c
      join crm.users a on a.id=c.user_id where c.lead_id=l.id and c.active),'{}') porcentajes
    from crm.leads l left join crm.users u on u.id=l.owner_id
    where $1::text is null or l.owner_id=$1 or exists(select from crm.collaborators where active and user_id=$1 and lead_id=l.id)
    or exists(select from crm.tasks where owner_id=$1 and lead_id=l.id and completed_at is null)
    or exists(select from crm.deals where owner_id=$1 and lead_id=l.id)
    order by l.created_at desc,l.id`,[me.role==='Asesor'?me.id:null])
  const byId=new Map(leads.map(l=>[l.id,Object.assign(l,{colaboradores:Object.keys(l.porcentajes),tareas:[],interacciones:[],gestion:[]})]))
  const ids=[...byId.keys()]
  const deals=await q(`select d.id,lead_id lead,title,coalesce(u.name,'') owner,stage,amount::float8 amount,
    coalesce(due::text,'') due,coalesce(closed::text,'') closed,reason from crm.deals d
    left join crm.users u on u.id=d.owner_id where lead_id=any($1) order by d.id`,[ids])
  for(const [key,sql] of [
    ['tareas',`select t.id,lead_id,action accion,coalesce(u.name,'') owner,coalesce(deal_id,'') deal,
      to_char(due_at,'YYYY-MM-DD"T"HH24:MI') "fechaHora" from crm.tasks t left join crm.users u on u.id=t.owner_id
      where completed_at is null and lead_id=any($1) order by due_at`],
    ['interacciones',`select i.id,lead_id,kind tipo,channel canal,direction,note nota,interest interes,
      other_interest "interesOtro",occurred_on::text fecha,u.name autor,coalesce(deal_id,'') deal
      from crm.interactions i left join crm.users u on u.id=i.author_id where lead_id=any($1) order by recorded_at desc`],
    ['gestion',`select m.id,lead_id,kind tipo,a.name actor,t.name con,previous anterior,reason motivo,
      to_char(created_at,'YYYY-MM-DD"T"HH24:MI') "fechaHora" from crm.management m
      join crm.users a on a.id=m.actor join crm.users t on t.id=m.target where lead_id=any($1) order by m.id desc`]
  ]) for(const {lead_id,...row} of await q(sql,[ids])) byId.get(lead_id)[key].push(row)
  const [config]=await q('select sender,line,extra,show_source as "showSource" from crm.settings')
  const campaigns=me.role==='Asesor'?[]:await q('select id,subject,body,segment,audience_count count,created_on::text date from crm.campaigns order by created_on desc')
  const companies=await q(`select id,name from crm.companies
    where $1::text is null or created_by=$1 or id=any($2::text[]) order by lower(name)`,
    [me.role==='Asesor'?me.id:null,leads.map(l=>l.companyId).filter(Boolean)])
  return {me,users,catalogs,leads,companies,deals,campaigns,config:config??{sender:'',line:'',extra:'',showSource:true}}
}
