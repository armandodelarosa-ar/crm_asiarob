import { useEffect, useRef } from 'react'
import { trapTab } from './Panel'
import { isolate, restoreDraftFocus } from '../lib/focus'
import { btnPrimary, btnSecondary } from '../lib/ui'

export default function ConfirmDialog({ onKeep, onDiscard, title = '¿Descartar los cambios?', description = 'Tienes información sin guardar. Si continúas, se perderá.', discardLabel = 'Descartar cambios', keepLabel = 'Seguir editando' }) {
  const overlayRef = useRef(null)
  const ref = useRef(null)
  const keepRef = useRef(null)

  const keptRef = useRef(false)

  useEffect(() => {
    const restoreBackground = isolate(overlayRef.current)
    keepRef.current?.focus()
    return () => {
      restoreBackground()
      if (keptRef.current) restoreDraftFocus()
    }
  }, [])

  const keep = () => {
    keptRef.current = true
    onKeep()
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      keep()
    } else if (e.key === 'Tab') {
      trapTab(e, ref.current)
    }
  }

  return (
    <div ref={overlayRef} className="fixed inset-0 z-50 grid place-items-center bg-graphite/50 p-4">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        onKeyDown={onKeyDown}
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 id="confirm-title" className="text-lg font-semibold">{title}</h2>
        <p id="confirm-desc" className="mt-2 text-sm text-ink2">{description}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onDiscard} className={btnSecondary}>{discardLabel}</button>
          <button ref={keepRef} type="button" onClick={keep} className={btnPrimary}>{keepLabel}</button>
        </div>
      </div>
    </div>
  )
}
