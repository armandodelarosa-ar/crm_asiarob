export function command(entry,v,users){
  const {kind,deal,task,user,segment}=entry
  const {lead,link}=v
  switch(kind){
    case 'deal': return [deal?'deals/'+deal.id:'deals',v,deal?'PATCH':'POST']
    case 'task':
      if(v.outcome==='Completada') return ['tasks/'+task.id+'/complete',{lead,reason:v.reason}]
      return [task?'tasks/'+task.id:'tasks',{lead,deal:link,accion:v.action,owner:v.owner,fechaHora:v.day+'T'+v.time},task?'PATCH':'POST']
    case 'chat': return ['interactions',{lead,deal:link,tipo:'Mensaje',canal:'WhatsApp',direction:v.direction,nota:'[Simulación · '+v.direction+'] '+v.body.trim()}]
    case 'contact': return ['leads/'+lead,{...v,optOut:!!v.optOut},'PATCH']
    case 'settings': return ['settings',{...v,showSource:!!v.source},'PUT']
    case 'campaign': return ['campaigns',{...v,segment}]
    case 'user': return [user?'users/'+user.id:'users',{...v,active:v.state==='Activo'},user?'PATCH':'POST']
    case 'goals': return ['goals',{goals:users.filter(u=>v[u.id+'m']).map(u=>({id:u.id,goal:v[u.id+'m'],week:v[u.id+'w']}))},'PUT']
  }
}