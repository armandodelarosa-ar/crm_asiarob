import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { createCalendar, eventId } from './calendar.js'

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } })
const task = { action: 'Llamar', done: false, starts: '2026-12-29T23:45:00', ends: '2026-12-30T00:15:00', owner: 'Ana', email: 'ana@empresa.test', previousEmail: null, lead: 'Laura', company: 'Norte', phone: '5512345678', deal: null }

function fakeGoogle(statuses = {}) {
  const calls = []
  const request = async (url, options) => {
    if (url.includes('/token')) {
      const claims = JSON.parse(Buffer.from(options.body.get('assertion').split('.')[1], 'base64url'))
      return Response.json({ access_token: claims.sub })
    }
    const email = options.headers.Authorization.slice(7)
    calls.push({ email, method: options.method, url, event: options.body && JSON.parse(options.body) })
    return Response.json({}, { status: statuses[options.method] ?? 200 })
  }
  return { calls, request }
}
const calendarFor = (row, request) => createCalendar({ query: async () => ({ rows: [row] }) },
  { client_email: 'crm@proyecto.test', private_key: privateKey }, request)

test('crea el evento en el calendario del asesor si todavía no existe', async () => {
  const { calls, request } = fakeGoogle({ PUT: 404 })
  assert.equal(await calendarFor(task, request).sync('t1'), true)
  assert.deepEqual(calls.map(c => [c.method, c.email]), [['PUT', 'ana@empresa.test'], ['POST', 'ana@empresa.test']])
  assert.equal(calls[1].event.id, eventId('t1'))
  assert.equal(calls[1].event.summary, 'Llamar · Laura (Norte)')
})

test('al cambiar de asesor mueve el evento', async () => {
  const { calls, request } = fakeGoogle()
  await calendarFor({ ...task, owner: 'Luis', email: 'luis@empresa.test', previousEmail: 'ana@empresa.test' }, request).sync('t1', 'Ana')
  assert.deepEqual(calls.map(c => [c.method, c.email]), [['DELETE', 'ana@empresa.test'], ['PUT', 'luis@empresa.test']])
})

test('un fallo de Google o un correo faltante no lanza errores al CRM', async t => {
  t.mock.method(console, 'error', () => {})
  assert.equal(await calendarFor(task, fakeGoogle({ PUT: 500 }).request).sync('t1'), false)
  assert.equal(await calendarFor({ ...task, owner: 'Elena', email: null }, fakeGoogle().request).sync('t1'), false)
})
