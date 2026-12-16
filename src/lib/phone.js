// Normalización de celulares. Función pura: sin React ni DOM.
// Clave canónica: "+" + código de país + número. Sin prefijo, se asume México (+52).
const ALLOWED = /^\+?[\d\s().-]*$/

export function normalizePhone(raw) {
  const text = String(raw ?? '').trim()
  if (!text) return { state: 'empty', key: '', display: '', message: '' }
  if (!ALLOWED.test(text) || text.indexOf('+', 1) > 0) {
    return { state: 'invalid', key: '', display: '', message: 'Usa solo números. No se admiten letras ni extensiones.' }
  }
  const intl = text.startsWith('+')
  const digits = text.replace(/\D/g, '')
  if (!digits) return { state: 'incomplete', key: '', display: '', message: 'Escribe el número a 10 dígitos.' }

  let cc
  let national
  if (intl) {
    if (digits.startsWith('52')) {
      cc = '52'
      national = digits.slice(2)
    } else {
      // Otros países: se conserva tal cual, sin forzar coincidencia con números mexicanos.
      if (digits.length < 8) return { state: 'incomplete', key: '', display: '', message: 'El número internacional está incompleto.' }
      if (digits.length > 15) return { state: 'invalid', key: '', display: '', message: 'El número internacional tiene demasiados dígitos.' }
      return { state: 'valid', key: `+${digits}`, display: `+${digits}`, message: '' }
    }
  } else if (digits.length === 12 && digits.startsWith('52')) {
    cc = '52'
    national = digits.slice(2)
  } else {
    cc = '52'
    national = digits
  }
  if (national.length < 10) return { state: 'incomplete', key: '', display: '', message: `Faltan ${10 - national.length} ${10 - national.length === 1 ? 'dígito' : 'dígitos'} para completar el número a 10 dígitos.` }
  if (national.length > 10) return { state: 'invalid', key: '', display: '', message: 'El número tiene más de 10 dígitos. Revisa si repetiste la lada o el código de país.' }
  return {
    state: 'valid',
    key: `+${cc}${national}`,
    display: `+${cc} ${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`,
    message: '',
  }
}

// Texto de consulta con solo dígitos y separadores: sirve para buscar por celular parcial.
export function phoneQueryDigits(q) {
  const t = String(q ?? '').trim()
  if (!t || !/^\+?[\d\s().-]+$/.test(t)) return ''
  const d = t.replace(/\D/g, '')
  return d.length >= 3 ? d : ''
}
