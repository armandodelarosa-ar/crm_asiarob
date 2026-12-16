export function isolate(el) {
  const changed = []
  let node = el
  while (node && node.parentElement && node !== document.body) {
    for (const sibling of node.parentElement.children) {
      if (sibling !== node && !sibling.inert && sibling.tagName !== 'SCRIPT') {
        sibling.inert = true
        changed.push(sibling)
      }
    }
    node = node.parentElement
  }
  return () => changed.forEach((s) => { s.inert = false })
}

export function isVisible(el) {
  return !!el && el.isConnected && el.getClientRects().length > 0
}

const FIELDS = 'input,select,textarea'
let lastDraft = null

if (typeof document !== 'undefined') {
  document.addEventListener('focusout', (e) => {
    const el = e.target
    if (!(el instanceof HTMLElement) || !el.matches(FIELDS) || !el.closest('[data-draft-form]')) return
    let start = null
    let end = null
    try { start = el.selectionStart; end = el.selectionEnd } catch { /* tipos sin selección */ }
    lastDraft = { el, start, end }
  })
}

function focusDraftField(entry) {
  const { el, start, end } = entry
  el.focus()
  if (start != null) {
    try { el.setSelectionRange(start, end) } catch { /* ignorado */ }
  }
}

export function restoreDraftFocus() {
  if(lastDraft?.el?.id && !lastDraft.el.isConnected){
    const restored=document.getElementById(lastDraft.el.id)
    if(restored?.closest('[data-draft-form]'))lastDraft={...lastDraft,el:restored}
  }
  if (lastDraft && isVisible(lastDraft.el) && !lastDraft.el.closest('[inert]')) {
    focusDraftField(lastDraft)
    return true
  }
  return false
}

export function focusEditingContext() {
  requestAnimationFrame(() => {
    if (restoreDraftFocus()) return
    const field = document.querySelector(`aside[role=dialog] [data-draft-form] :is(${FIELDS})`)
    ;(field || document.getElementById('panel-title'))?.focus()
  })
}
