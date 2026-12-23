import { createRoot } from 'react-dom/client'
import './index.css'
import Session from './Session.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(import.meta.env.VITE_PUBLIC_CRM!=='yes' && new URLSearchParams(location.search).get('demo')==='1'?<App/>:<Session/>)
