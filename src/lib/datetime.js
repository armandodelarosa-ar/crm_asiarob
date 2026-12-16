export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

const pad = (n, len = 2) => String(n).padStart(len, '0')
const isInt = (s) => /^\d+$/.test(s)

// Valida día, mes, año, hora y minutos sin normalizar ni truncar. Devuelve errores por campo y `YYYY-MM-DDTHH:mm`.
export function validateDateTime({ dia = '', mes = '', anio = '', hora = '', minuto = '' }) {
  const errors = {}
  const d = dia.trim()
  const a = anio.trim()
  const h = hora.trim()
  const mi = minuto.trim()
  let year
  let month
  let day

  if (!a) errors.anio = 'Escribe el año con cuatro cifras.'
  else if (!isInt(a) || a.length !== 4 || Number(a) < 1000) errors.anio = 'Escribe el año con cuatro cifras.'
  else year = Number(a)

  if (mes === '') errors.mes = 'Elige el mes.'
  else month = Number(mes)

  if (!d) errors.dia = 'Escribe el día.'
  else if (!isInt(d) || d.length > 2 || Number(d) < 1) errors.dia = 'Escribe un día válido (1 a 31).'
  else day = Number(d)

  if (!errors.dia && !errors.mes && !errors.anio) {
    const real = new Date(year, month, day)
    real.setFullYear(year)
    if (real.getFullYear() !== year || real.getMonth() !== month || real.getDate() !== day) {
      errors.dia = `${MONTHS[month][0].toUpperCase()}${MONTHS[month].slice(1)} de ${year} no tiene día ${day}.`
    }
  }

  let hh
  let mm
  if (!h) errors.hora = 'Escribe la hora (00 a 23).'
  else if (!isInt(h) || h.length > 2 || Number(h) > 23) errors.hora = 'La hora debe estar entre 00 y 23.'
  else hh = Number(h)

  if (!mi) errors.minuto = 'Escribe los minutos (00 a 59).'
  else if (!isInt(mi) || mi.length > 2 || Number(mi) > 59) errors.minuto = 'Los minutos deben estar entre 00 y 59.'
  else mm = Number(mi)

  if (Object.keys(errors).length) return { errors, value: '' }
  return { errors, value: `${pad(year, 4)}-${pad(month + 1)}-${pad(day)}T${pad(hh)}:${pad(mm)}` }
}

export function partsFromValue(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value || '')
  if (!m) return null
  return { anio: m[1], mes: String(Number(m[2]) - 1), dia: String(Number(m[3])), hora: m[4], minuto: m[5] }
}

export function describeDateTime(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value)
  return `${Number(m[3])} de ${MONTHS[Number(m[2]) - 1]} de ${m[1]} a las ${m[4]}:${m[5]}`
}
