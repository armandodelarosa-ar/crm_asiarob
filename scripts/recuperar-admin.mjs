import pg from 'pg'
import { readFile } from 'node:fs/promises'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { derive } from './server/db.js'

async function reset() {
  const { PGDATABASE, PGHOST, PGUSER } = process.env
  if (PGDATABASE !== 'crm_asiarob' || PGHOST !== 'n8n-postgres' || PGUSER !== 'crm_runtime') throw Error()
  let password = ''
  process.stdin.setEncoding('utf8')
  for await (const chunk of process.stdin) password += chunk
  if (password.length < 12 || password.length > 256 || !password.trim()) throw Error()
  const pm2 = process.env.CRM_PM2 === '1'
  const client = new pg.Client({
    host: pm2 ? (await readFile('/run/asiarob-crm/host','utf8')).trim() : PGHOST,
    database: PGDATABASE, user: PGUSER, port: 5432,
    password: (await readFile(pm2 ? '/run/asiarob-crm/runtime' : '/run/secrets/runtime','utf8')).trim(),
    connectionTimeoutMillis: 5000, options: '-c statement_timeout=8000 -c lock_timeout=3000'
  })
  await client.connect()
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock(56839)')
    const { rows } = await client.query(`
      SELECT u.id FROM crm.users u JOIN crm.accounts a ON a.user_id=u.id
      WHERE current_database()='crm_asiarob' AND current_user='crm_runtime'
        AND u.id='admin' AND u.name='Administrador' AND u.active AND u.role='Sistemas'
      FOR UPDATE OF u,a`)
    if (rows.length !== 1) throw Error()
    const salt = randomBytes(16).toString('hex')
    const digest = (await derive(password,salt,64)).toString('hex')
    const result = await client.query(
      'UPDATE crm.accounts SET salt=$1,digest=$2 WHERE user_id=$3 RETURNING salt,digest',
      [salt,digest,rows[0].id])
    if (result.rowCount !== 1) throw Error()
    const saved = result.rows[0]
    if (!timingSafeEqual(await derive(password,saved.salt,64), Buffer.from(saved.digest,'hex'))) throw Error()
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    await client.end()
  }
}
reset().then(() => process.stdout.write('OK')).catch(() => { process.exitCode=1 })
