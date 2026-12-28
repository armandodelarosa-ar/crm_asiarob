import {useRef,useState} from 'react'
import App from './App'

export default function Session(){
  const [state,setState]=useState(null)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const pending=useRef(false)
  const token=useRef('')
  async function request(path,body,method='POST'){
    const response=await fetch('/api/'+path,{method,headers:{
      'Content-Type':'application/json',Authorization:'Bearer '+token.current
    },body:body?JSON.stringify(body):undefined})
    if(response.status===401){token.current='';setState(null)}
    if(response.status===204) return
    const data=await response.json()
    if(!response.ok) throw Error(data.error||'Servicio no disponible')
    return data
  }
  async function save(path,body,method){
    if(pending.current) return
    pending.current=true
    setBusy(true)
    setError('')
    try{
      const result=await request(path,body,method)
      setState(result.state)
      return result
    }catch(e){setError(e.message);window.alert('No se confirmó el guardado. '+e.message)}
    finally{pending.current=false;setBusy(false)}
  }
  async function login(e){
    e.preventDefault()
    setBusy(true)
    setError('')
    try{
      token.current=(await request('login',Object.fromEntries(new FormData(e.currentTarget)))).token
      setState(await request('bootstrap',null,'GET'))
    }catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  async function logout(){
    try{await request('logout',{})}catch{setError('No fue posible contactar al servidor')}
    finally{token.current='';setState(null)}
  }
  if(state) return <App remote={{...state,save,logout,busy}}/>
  return <main className="grid min-h-dvh place-items-center bg-canvas p-6 text-ink">
    <form onSubmit={login} className="grid w-full max-w-sm gap-5 rounded-xl border border-line bg-white p-8 shadow-sm">
      <div><small>Asia Robótica{import.meta.env.CRM_REAL?' · Producción · Datos reales':import.meta.env.VITE_PUBLIC_CRM==='yes'?'':' · Desarrollo local'}</small><h1 className="text-2xl font-semibold">Acceso al CRM</h1></div>
      <label>Usuario<input className="mt-1 block w-full rounded border border-line p-2" required name="name" autoComplete="username"/></label>
      <label>Contraseña<input className="mt-1 block w-full rounded border border-line p-2" name="password" type="password" required autoComplete="current-password"/></label>
      {error && <p role="alert">{error}</p>}
      <button className="rounded bg-ink p-3 text-white" disabled={busy}>{busy?'Conectando…':'Entrar'}</button>
      {import.meta.env.VITE_PUBLIC_CRM!=='yes' && <a href="?demo=1" className="text-center underline">Abrir demostración sin conexión</a>}
    </form>
  </main>
}
