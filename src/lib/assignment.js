/**
 * Lógica centralizada de asignaciones comerciales para actividades y oportunidades.
 * Separa:
 * - originalOwner: responsable histórico del registro
 * - selectedOwner: responsable actualmente seleccionado en el formulario
 * - selectionSource: 'original' | 'suggested' | 'explicit' | 'cleared' | 'pending'
 */

export const NO_ACTIVE_ADVISORS_MSG = 'No hay asesores activos disponibles para este seguimiento.'
export const INACTIVE_DEAL_OWNER_MSG =
  'El asesor de esta oportunidad está inactivo. Selecciona quién realizará el seguimiento.'

function computeSuggestion({ kind = 'task', dealOwner = '', contactOwner = '', profile = '', activeAdvisors = [] }) {
  if (!activeAdvisors.length) {
    return { selectedOwner: '', selectionSource: 'pending' }
  }
  const candidate = kind === 'task' ? dealOwner || contactOwner : contactOwner
  if (candidate && activeAdvisors.includes(candidate)) {
    return { selectedOwner: candidate, selectionSource: 'suggested' }
  }
  if (kind === 'task') {
    return { selectedOwner: '', selectionSource: 'pending' }
  }
  if (activeAdvisors.includes(profile)) {
    return { selectedOwner: profile, selectionSource: 'suggested' }
  }
  return { selectedOwner: activeAdvisors[0] || '', selectionSource: activeAdvisors.length ? 'suggested' : 'pending' }
}

export function createInitialAssignmentState({
  kind = 'task',
  isExisting = false,
  existingOwner = '',
  dealOwner = '',
  contactOwner = '',
  profile = '',
  activeAdvisors = [],
}) {
  if (isExisting) {
    return {
      isExisting: true,
      originalOwner: existingOwner || '',
      selectedOwner: existingOwner || '',
      selectionSource: 'original',
    }
  }
  const { selectedOwner, selectionSource } = computeSuggestion({
    kind,
    dealOwner,
    contactOwner,
    profile,
    activeAdvisors,
  })
  return {
    isExisting: false,
    originalOwner: '',
    selectedOwner,
    selectionSource,
  }
}

export function applyContextChange(state, context) {
  if (state.isExisting) return state
  const { activeAdvisors = [] } = context
  if (state.selectionSource === 'explicit') {
    if (state.selectedOwner && activeAdvisors.includes(state.selectedOwner)) {
      return state
    }
    return {
      ...state,
      selectedOwner: '',
      selectionSource: 'cleared',
    }
  }
  if (state.selectionSource === 'cleared') {
    return state
  }
  const { selectedOwner, selectionSource } = computeSuggestion(context)
  return { ...state, selectedOwner, selectionSource }
}

export function applyExplicitSelection(state, owner) {
  if (state.isExisting) {
    return {
      ...state,
      selectedOwner: owner,
      selectionSource: 'explicit',
    }
  }
  return {
    ...state,
    selectedOwner: owner,
    selectionSource: owner ? 'explicit' : 'cleared',
  }
}

export function resolveAssignmentView(state, { kind = 'task', dealOwner = '', activeAdvisors = [] }) {
  const { isExisting, originalOwner, selectedOwner } = state
  const options = isExisting
    ? [
        ...(kind === 'task' ? [{ value: '', label: 'Sin asignar' }] : []),
        ...(originalOwner && !activeAdvisors.includes(originalOwner)
          ? [{ value: originalOwner, label: `${originalOwner} (Inactivo)` }]
          : []),
        ...activeAdvisors,
      ]
    : [{ value: '', label: 'Seleccionar asesor' }, ...activeAdvisors]

  const ownerInactive = Boolean(isExisting && selectedOwner && !activeAdvisors.includes(selectedOwner))
  const dealOwnerInactive = Boolean(!isExisting && activeAdvisors.length && kind === 'task' && dealOwner && !activeAdvisors.includes(dealOwner) && !selectedOwner)
  const noActiveAdvisors = Boolean(!isExisting && !activeAdvisors.length)

  return {
    value: selectedOwner,
    options,
    ownerInactive,
    dealOwnerInactive,
    noActiveAdvisors,
  }
}

export function validateAssignmentForSave(state, { activeAdvisors = [] }) {
  const { isExisting, originalOwner, selectedOwner } = state
  if (!isExisting) {
    if (!activeAdvisors.length) {
      return { ok: false, error: NO_ACTIVE_ADVISORS_MSG }
    }
    if (!selectedOwner) {
      return { ok: false, error: 'Selecciona un asesor activo para continuar.' }
    }
    if (!activeAdvisors.includes(selectedOwner)) {
      return { ok: false, error: `El asesor "${selectedOwner}" está inactivo. Selecciona un asesor activo.` }
    }
    return { ok: true, owner: selectedOwner }
  }

  if (selectedOwner === originalOwner) {
    return { ok: true, owner: originalOwner }
  }
  if (!selectedOwner) {
    return { ok: true, owner: '' }
  }
  if (activeAdvisors.includes(selectedOwner)) {
    return { ok: true, owner: selectedOwner }
  }
  return { ok: false, error: `No se puede asignar a "${selectedOwner}" porque está inactivo.` }
}
