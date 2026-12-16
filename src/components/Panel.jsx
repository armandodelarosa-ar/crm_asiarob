import { useEffect, useRef } from 'react'
import { Icon } from './Icons'
import { isolate, isVisible } from '../lib/focus'

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

export function trapTab(e, container) {
  const items = [...container.querySelectorAll(FOCUSABLE)].filter(isVisible)
  if (!items.length) return
  const idx = items.indexOf(document.activeElement)
  if (e.shiftKey && idx <= 0) {
    e.preventDefault()
    items[items.length - 1].focus()
  } else if (!e.shiftKey && (idx === -1 || idx === items.length - 1)) {
    e.preventDefault()
    items[0].focus()
  }
}

export default function Panel({ labelledBy, mobile, onRequestClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    ref.current?.querySelector('[data-panel-focus]')?.focus()
  }, [])

  useEffect(() => (mobile ? isolate(ref.current) : undefined), [mobile])

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      onRequestClose()
    } else if (mobile && e.key === 'Tab') {
      trapTab(e, ref.current)
    }
  }

  return (
    <aside
      ref={ref}
      role="dialog"
      aria-modal={mobile ? 'true' : undefined}
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      className="flex min-h-0 flex-col bg-white max-lg:fixed max-lg:inset-0 max-lg:z-40 lg:w-[420px] lg:shrink-0 lg:border-l lg:border-line"
    >
      {children}
    </aside>
  )
}

export function PanelHeader({ id, title, subtitle, onClose, closeLabel, children }) {
  return (
    <header className="on-dark shrink-0 bg-navy px-5 py-4 text-white">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} tabIndex={-1} data-panel-focus title={title} className="line-clamp-2 break-words text-lg font-semibold leading-6 outline-offset-4">
            {title}
          </h2>
          {subtitle && <p className="line-clamp-2 break-words text-sm text-[#C9D3E0]">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="-mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-white transition-colors duration-150 hover:bg-white/10"
        >
          <Icon name="x" />
        </button>
      </div>
      {children}
    </header>
  )
}
