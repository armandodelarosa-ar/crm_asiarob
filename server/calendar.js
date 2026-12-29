// Sincronización en un solo sentido: seguimientos del CRM → Google Calendar de cada asesor.
import { createHash, createSign } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const TIME_ZONE = 'America/Mexico_City'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events'
const SCOPE = 'https://www.googleapis.com/auth/calendar.events'

const TASK = `select t.action, t.completed_at is not null done,
    to_char(t.due_at,'YYYY-MM-DD"T"HH24:MI:SS') starts,
    to_char(t.due_at + interval '30 minutes','YYYY-MM-DD"T"HH24:MI:SS') ends,
    u.name owner, u.google_email email, coalesce(l.legacy_name,concat_ws(' ',l.first_names,l.last_names)) lead,
    l.company, l.phone, d.title deal,
    (select google_email from crm.users where lower(name)=lower($2)) "previousEmail"
  from crm.tasks t join crm.leads l on l.id=t.lead_id
    left join crm.users u on u.id=t.owner_id left join crm.deals d on d.id=t.deal_id
  where t.id=$1`

// Un ID derivado del seguimiento permite actualizar sin guardar nada en la base ni duplicar eventos.
export const eventId = taskId => createHash('sha256').update(taskId).digest('hex')

export function createCalendar(pool, key, request = fetch) {
  const tokens = new Map()
  let queue = Promise.resolve()

  async function tokenFor(email) {
    const cached = tokens.get(email)
    if (cached?.until > Date.now()) return cached.token
    const now = Math.floor(Date.now() / 1000)
    const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')
    // `sub` actúa en nombre del asesor mediante la delegación en todo el dominio.
    const unsigned = encode({ alg: 'RS256', typ: 'JWT' }) + '.' +
      encode({ iss: key.client_email, sub: email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 })
    const signature = createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url')
    const res = await request(TOKEN_URL, {
      method: 'POST', signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: unsigned + '.' + signature })
    })
    const body = await res.json()
    if (!res.ok) throw Error('Google rechazó el acceso a ' + email + ': ' + (body.error_description ?? body.error ?? res.status))
    tokens.set(email, { token: body.access_token, until: Date.now() + 50 * 60000 })
    return body.access_token
  }

  async function send(email, method, path, event, allowed = []) {
    const res = await request(EVENTS_URL + path, {
      method, signal: AbortSignal.timeout(10000),
      headers: { Authorization: 'Bearer ' + await tokenFor(email), 'Content-Type': 'application/json' },
      body: event && JSON.stringify(event)
    })
    if (!res.ok && !allowed.includes(res.status)) {
      const body = await res.json().catch(() => null)
      throw Error(method + ' en el calendario de ' + email + ': ' + (body?.error?.message ?? res.status))
    }
    return res.status
  }

  async function push(taskId, previousOwner) {
    const { rows: [task] } = await pool.query(TASK, [taskId, previousOwner ?? null])
    if (!task) return
    const id = eventId(taskId)
    const { email, previousEmail } = task
    if (previousEmail && previousEmail !== email) await send(previousEmail, 'DELETE', '/' + id, undefined, [404, 410])
    if (!email) {
      if (task.owner) throw Error('Falta el correo de ' + task.owner + ' en Configuración')
      return
    }
    const event = {
      id,
      status: 'confirmed',
      summary: (task.done ? '✅ ' : '') + task.action + ' · ' + task.lead + (task.company ? ' (' + task.company + ')' : ''),
      description: [task.phone && 'Teléfono: ' + task.phone, task.deal && 'Oportunidad: ' + task.deal,
        'Creado desde CRM Asia Robótica. Los cambios se hacen en el CRM.'].filter(Boolean).join('\n'),
      start: { dateTime: task.starts, timeZone: TIME_ZONE },
      end: { dateTime: task.ends, timeZone: TIME_ZONE }
    }
    if (await send(email, 'PUT', '/' + id, event, [404]) === 404) await send(email, 'POST', '', event)
  }

  // Los cambios se envían en orden. Un fallo de Google se registra y no afecta al CRM.
  function sync(taskId, previousOwner) {
    const result = queue.then(() => push(taskId, previousOwner)).then(() => true, err => {
      console.error('Google Calendar, seguimiento ' + taskId + ':', err.message)
      return false
    })
    queue = result
    return result
  }

  async function syncPending() {
    const { rows } = await pool.query('select id from crm.tasks where completed_at is null order by due_at')
    let ok = 0
    for (const { id } of rows) if (await sync(id)) ok++
    return { ok, failed: rows.length - ok }
  }

  return { sync, syncPending }
}

const readJson = async file => JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''))

// Sin la llave de la cuenta de servicio la integración queda apagada.
export async function loadCalendar(pool, file) {
  try {
    const key = await readJson(file)
    if (!key.client_email || !key.private_key) throw Error()
    console.log('Google Calendar activado')
    return createCalendar(pool, key)
  } catch (e) {
    // No imprimir el detalle: un error de JSON puede incluir fragmentos de la llave.
    console.log('Google Calendar desactivado' + (e.code === 'ENOENT' ? '' : ': revisa la llave (' + (e.code ?? e.name) + ')'))
    return null
  }
}

export async function runSyncCommand(calendar) {
  if (!calendar) throw Error('Configura Google Calendar antes de sincronizar')
  const { ok, failed } = await calendar.syncPending()
  console.log('Seguimientos sincronizados: ' + ok + '. Con error: ' + failed + '.')
  if (failed) process.exitCode = 1
}
