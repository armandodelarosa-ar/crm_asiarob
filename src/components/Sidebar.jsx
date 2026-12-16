import { useEffect, useState } from 'react'
import { Icon } from './Icons'

export const NAV = [
  { key: 'leads', label: 'Prospectos', icon: 'users' },
  { key: 'opps', label: 'Oportunidades', icon: 'target' },
  { key: 'clients', label: 'Clientes', icon: 'building' },
]

export function NavButton({ item, active, onClick, labelCls }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      aria-label={item.label}
      className={`relative flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition-colors duration-150 ${
        active ? 'bg-white/10 text-white' : 'text-[#C9D1DB] hover:bg-white/5 hover:text-white'
      }`}
    >
      {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-brand" />}
      <Icon name={item.icon} className="h-5 w-5 shrink-0" />
      <span className={labelCls}>{item.label}</span>
    </button>
  )
}

export default function Sidebar({ tab, onNavigate, pinned, onTogglePin, navTick = 0 }) {
  const [collapsed, setCollapsed] = useState(false)
  useEffect(() => {
    if (navTick) setCollapsed(true)
  }, [navTick])
  const expandable = !pinned && !collapsed
  const labelCls = pinned ? 'whitespace-nowrap' : expandable ? 'hidden whitespace-nowrap group-hover:inline group-focus-within:inline' : 'hidden'
  return (
    <div className={`relative hidden shrink-0 transition-[width] duration-200 md:block ${pinned ? 'w-56' : 'w-16'}`}>
      <aside
        onMouseLeave={() => setCollapsed(false)}
        onKeyDown={() => setCollapsed(false)}
        className={`on-dark group absolute inset-y-0 left-0 z-30 flex flex-col overflow-hidden bg-graphite p-2 transition-[width,box-shadow] duration-200 ${
          pinned ? 'w-56' : expandable ? 'w-16 hover:w-56 hover:shadow-2xl focus-within:w-56 focus-within:shadow-2xl' : 'w-16'
        }`}
      >
        <div className="flex h-14 items-center gap-3 px-3">
          <span aria-hidden="true" className="h-6 w-1 shrink-0 rounded-sm bg-brand" />
          <span className="whitespace-nowrap text-base font-bold tracking-tight text-white">
            <span className={pinned ? 'hidden' : expandable ? 'group-hover:hidden group-focus-within:hidden' : ''}>AR</span>
            <span className={pinned ? '' : expandable ? 'hidden group-hover:inline group-focus-within:inline' : 'hidden'}>Asia Robótica</span>
            <span className="sr-only"> CRM</span>
          </span>
        </div>
        <nav aria-label="Navegación principal" className="mt-2 flex flex-col gap-1">
          {NAV.map((item) => (
            <NavButton key={item.key} item={item} active={tab === item.key} onClick={() => onNavigate(item.key)} labelCls={labelCls} />
          ))}
        </nav>
        <button
          type="button"
          onClick={onTogglePin}
          aria-pressed={pinned}
          aria-label="Fijar barra lateral"
          className={`mt-auto flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-sm transition-colors duration-150 hover:bg-white/5 ${pinned ? 'text-white' : 'text-[#C9D1DB]'}`}
        >
          <Icon name="pin" className="h-5 w-5 shrink-0" />
          <span className={labelCls}>{pinned ? 'Barra fijada' : 'Fijar barra'}</span>
        </button>
      </aside>
    </div>
  )
}
