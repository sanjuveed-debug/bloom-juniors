import test from 'node:test'
import assert from 'node:assert/strict'
import { onRequestPost } from '../functions/api/daily-reminders.js'
import { runReminders } from '../workers/return-reminder/index.js'
import { emailLedger } from './helpers/email-ledger.js'

const owner = '11111111-1111-4111-8111-111111111111'
const otherOwner = '22222222-2222-4222-8222-222222222222'
const env = { CRON_SECRET: 'synthetic-cron-secret-long-enough', SUPABASE_URL: 'https://database.invalid', SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service', RESEND_API_KEY: 'synthetic-email', USAGE_NOTIFY_FROM: 'Bloom <bloom@example.test>' }

test('keyset pages reach beyond the default database window and bound deliveries without skipping failed rows', async () => {
  const rows = Array.from({ length: 1105 }, (_, i) => ({
    user_id: i < 1100 ? owner : otherOwner, profile_id: `${i < 1100 ? 'child' : 'a-child'}-${String(i).padStart(4, '0')}`, updated_at: '2026-01-01T00:00:00Z',
    progress: { lastLoginDate: '2020-01-01', returnReminder: { enabled: i >= 1080, time: '00:00', timezone: 'UTC' } },
  }))
  const seen = [], sends = [], original = globalThis.fetch
  const ledger = emailLedger()
  let requests = 0
  globalThis.fetch = async (href, init = {}) => {
    requests++
    const url = new URL(href)
    if (url.pathname.endsWith('/child_progress') && init.method !== 'PATCH') {
      assert.equal(url.searchParams.get('order'), 'user_id.asc,profile_id.asc')
      assert.equal(url.searchParams.get('limit'), '20')
      const filter = url.searchParams.get('or')
      const afterUser = filter?.match(/user_id\.gt\.([^,]+)/)[1] || ''
      const afterProfile = filter?.match(/profile_id\.gt\."([^"]+)"/)[1] || ''
      return Response.json(rows.filter(row => row.user_id > afterUser || (row.user_id === afterUser && row.profile_id > afterProfile)).slice(0, 20))
    }
    if (url.pathname.endsWith('/child_profiles')) {
      const ids = [...url.searchParams.get('id').matchAll(/"([^"]+)"/g)].map(match => match[1])
      assert.ok(ids.length <= 20)
      return Response.json(ids.map(id => ({ id, user_id: rows.find(row => row.profile_id === id).user_id, name: 'Synthetic child', age_group: 'early' })))
    }
    if (url.pathname.endsWith('/guardian_profiles')) {
      assert.match(url.searchParams.get('user_id'), /^in\.\(/)
      return Response.json([{ user_id: owner }, { user_id: otherOwner }])
    }
    if (url.pathname.includes('/auth/v1/admin/')) return Response.json({ id: url.pathname.split('/').at(-1), email: 'verified@example.test', email_confirmed_at: '2026-01-01' })
    if (url.hostname === 'api.resend.com') {
      const profile = new URL(JSON.parse(init.body).html.match(/href="([^"]+)"/)[1].replaceAll('&amp;', '&')).searchParams.get('profile')
      sends.push(profile)
      // A failed recipient must not prevent later rows from being considered.
      return profile === 'child-1082' ? Response.json({}, { status: 503 }) : Response.json({ id: 'synthetic-message' })
    }
    if (init.method === 'PATCH') return Response.json([{}])
    throw Error('Unexpected request')
  }
  try {
    let cursor = null
    do {
      requests = 0
      const url = new URL('https://bloomjuniors.com/api/daily-reminders')
      if (cursor) url.searchParams.set('cursor', cursor)
      const response = await onRequestPost({ env: { ...env, EMAIL_LEDGER: ledger }, request: new Request(url, { method: 'POST', headers: { Authorization: `Bearer ${env.CRON_SECRET}` } }) })
      const result = await response.json()
      assert.equal(response.status, 200)
      assert.ok(result.due <= 8)
      assert.ok(requests <= 35)
      seen.push(result.checked)
      assert.notEqual(result.nextCursor, cursor || 'initial')
      cursor = result.nextCursor
    } while (cursor)
    assert.equal(seen.reduce((a, b) => a + b, 0), rows.length)
    assert.deepEqual(sends, [...rows.slice(1080, 1086), ...rows.slice(1100)].map(row => row.profile_id))
  } finally { globalThis.fetch = original }
})

test('invalid cursor cannot reach the database', async () => {
  const original = globalThis.fetch
  globalThis.fetch = () => { throw Error('Database should not be reached') }
  try {
    const response = await onRequestPost({ env, request: new Request('https://bloomjuniors.com/api/daily-reminders?cursor=invalid', { method: 'POST', headers: { Authorization: `Bearer ${env.CRON_SECRET}` } }) })
    assert.equal(response.status, 400)
  } finally { globalThis.fetch = original }
})

async function job(responses, initial = '') {
  let stored = initial
  const requests = [], logs = [], original = globalThis.fetch, log = console.log
  globalThis.fetch = async (url, init) => {
    requests.push({ url: new URL(url), init })
    const result = responses.shift()
    if (result instanceof Error) throw result
    return result instanceof Response ? result : Response.json(result)
  }
  console.log = value => logs.push(JSON.parse(value))
  let error
  try {
    await runReminders({ ...env, REMINDER_CURSOR: { get: async () => stored, put: async (key, value) => { assert.equal(key, 'cursor'); stored = value } } })
  } catch (caught) { error = caught }
  finally { globalThis.fetch = original; console.log = log }
  return { stored, requests, logs, error }
}
const page = nextCursor => ({ ok: true, failed: 0, sent: 1, nextCursor })

test('scheduler follows continuation and clears the cursor only after completing the scan', async () => {
  const result = await job([page('next-page'), page(null)], 'saved-page')
  assert.equal(result.error, undefined)
  assert.deepEqual(result.requests.map(item => item.url.searchParams.get('cursor')), ['saved-page', 'next-page'])
  assert.equal(result.stored, '')
  assert.deepEqual(result.logs, [{ job: 'return-reminders', pages: 2, sent: 2, failed: 0, continued: false }])
})

test('scheduler preserves the last completed page on HTTP, JSON or stalled-cursor failure', async () => {
  for (const bad of [Response.json({}, { status: 503 }), new Response('invalid-json'), page('next-page'), { ...page(null), failed: -1 }]) {
    const result = await job([page('next-page'), bad])
    assert.ok(result.error)
    assert.equal(result.stored, 'next-page')
  }
})

test('scheduler checkpoints a bounded run so the next scheduled run starts after it', async () => {
  const result = await job(Array.from({ length: 40 }, (_, i) => page(`page-${i}`)))
  assert.equal(result.error, undefined)
  assert.equal(result.requests.length, 40)
  assert.equal(result.stored, 'page-39')
})

test('delivery failures surface as a failed job after safe page advancement', async () => {
  const result = await job([{ ...page(null), failed: 1 }])
  assert.match(result.error.message, /delivery failed/)
  assert.equal(result.stored, '')
  assert.equal(result.logs[0].failed, 1)
})

test('scheduler checkpoints when its time budget is reached', async () => {
  const original = Date.now
  let calls = 0
  Date.now = () => calls++ === 0 ? 0 : 120001
  try {
    const result = await job([page('continue-later')])
    assert.equal(result.error, undefined)
    assert.equal(result.requests.length, 1)
    assert.equal(result.stored, 'continue-later')
  } finally { Date.now = original }
})
