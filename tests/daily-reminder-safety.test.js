import test from 'node:test'
import assert from 'node:assert/strict'
import { onRequestPost } from '../functions/api/daily-reminders.js'
import { emailLedger } from './helpers/email-ledger.js'

const owner = '11111111-1111-4111-8111-111111111111'
const env = { CRON_SECRET: 'synthetic-cron-secret-long-enough', SUPABASE_URL: 'https://database.invalid', SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service', RESEND_API_KEY: 'synthetic-email', USAGE_NOTIFY_FROM: 'Bloom <bloom@example.test>' }
async function scenario(options = {}) {
  const row = { user_id: owner, profile_id: 'synthetic-child', updated_at: '2026-01-01T00:00:00Z', progress: {
    lastLoginDate: '2020-01-01', totalStars: 7, returnReminder: { enabled: true, time: '00:00', timezone: 'UTC', ...options.reminder },
  } }
  const rows = options.siblings ? [row, { ...structuredClone(row), profile_id: 'synthetic-sibling' }] : [row]
  const calls = [], accepted = new Map(), attempts = []
  let patchCount = 0
  const ledger = emailLedger()
  const original = globalThis.fetch
  globalThis.fetch = async (href, init = {}) => {
    const url = new URL(href)
    calls.push({ url: url.href, init })
    if (url.hostname === 'push.example.test') return new Response(null, { status: 201 })
    if (url.pathname.includes('/auth/v1/admin/users/')) {
      if (options.authThrows) throw Error('Synthetic auth outage')
      return Response.json(options.auth || { id: owner, email: 'verified@example.test', email_confirmed_at: '2026-01-01' }, { status: options.authStatus || 200 })
    }
    if (url.hostname === 'api.resend.com') {
      const key = init.headers['Idempotency-Key'], body = init.body
      attempts.push({ key, body })
      if (accepted.has(key) && accepted.get(key) !== body) return Response.json({ error: 'different payload' }, { status: 409 })
      accepted.set(key, body)
      return Response.json(options.providerBody || { id: 'synthetic-accepted-message' })
    }
    if (url.pathname.endsWith('/child_progress') && init.method === 'PATCH') {
      patchCount++
      if (options.failFirstPatch && patchCount === 1) return Response.json({}, { status: 503 })
      if (options.concurrentEdit) {
        row.progress.totalStars = 99
        row.updated_at = '2026-02-01T00:00:00Z'
      }
      const target = rows.find(item => url.searchParams.get('profile_id') === `eq.${item.profile_id}`)
      if (url.searchParams.get('updated_at') !== `eq.${target.updated_at}`) return Response.json([])
      assert.equal(init.headers.Prefer, 'return=representation')
      Object.assign(target, JSON.parse(init.body))
      return Response.json([target])
    }
    if (url.pathname.endsWith('/child_progress')) return Response.json(structuredClone(rows))
    if (url.pathname.endsWith('/child_profiles')) return Response.json(rows.map(item => ({ id: item.profile_id, user_id: owner, age_group: 'early', name: 'Synthetic child' })))
    if (url.pathname.endsWith('/guardian_profiles')) return Response.json([{ user_id: owner, email: 'edited-unverified@example.test' }])
    throw Error('Unexpected synthetic request')
  }
  const run = async () => (await onRequestPost({ env: { ...env, EMAIL_LEDGER: ledger, ...options.env }, request: new Request('https://bloomjuniors.com/api/daily-reminders', { method: 'POST', headers: { Authorization: `Bearer ${env.CRON_SECRET}` } }) })).json()
  try {
    const first = await run()
    const second = options.retry ? await run() : null
    return { first, second, calls, attempts, accepted, row }
  } finally { globalThis.fetch = original }
}

test('daily emails use fresh verified account identity and cache the lookup across siblings', async () => {
  const result = await scenario({ siblings: true })
  assert.equal(result.first.sent, 2)
  assert.equal(result.calls.filter(call => call.url.includes('/auth/v1/admin/users/')).length, 1)
  assert.ok(result.attempts.every(call => JSON.parse(call.body).to[0] === 'verified@example.test'))
  assert.ok(result.attempts.every(call => !call.body.includes('edited-unverified@example.test')))
  assert.notEqual(result.attempts[0].key, result.attempts[1].key)
})

test('unconfirmed, deleted, mismatched or unavailable account identities cannot receive email', async () => {
  for (const options of [
    { auth: { id: owner, email: 'unverified@example.test' } },
    { auth: { id: 'another-account', email: 'verified@example.test', email_confirmed_at: '2026-01-01' } },
    { authStatus: 404 }, { authThrows: true },
  ]) {
    const result = await scenario(options)
    assert.equal(result.attempts.length, 0)
    assert.equal(result.first.sent, 0)
    assert.equal(result.first.failed, 1)
  }
})

test('a reminder cannot replace newer learning data while recording its delivery', async () => {
  const result = await scenario({ concurrentEdit: true })
  assert.equal(result.first.emailSent, 1, 'provider accepted the message')
  assert.equal(result.first.sent, 0, 'the stale delivery marker was not saved')
  assert.equal(result.first.failed, 1)
  assert.equal(result.row.progress.totalStars, 99)
  assert.equal(result.row.progress.returnReminder.lastSentDate, undefined)
})

test('an accepted email followed by a failed progress write retries with the same provider key and body', async () => {
  const result = await scenario({ failFirstPatch: true, retry: true })
  assert.equal(result.first.failed, 1)
  assert.equal(result.second.sent, 1)
  assert.equal(result.attempts.length, 1, 'a saved provider receipt prevents another provider request')
  assert.equal(result.accepted.size, 1, 'the provider sees one logical email')
})

test('a provider response without a message ID never records success', async () => {
  const result = await scenario({ providerBody: {} })
  assert.equal(result.first.emailSent, 0)
  assert.equal(result.first.sent, 0)
  assert.equal(result.row.progress.returnReminder.lastSentDate, undefined)
})

test('phone-only reminders work without email configuration or an email identity lookup', async () => {
  const receiver = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])
  const vapid = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
  const privateKey = await crypto.subtle.exportKey('jwk', vapid.privateKey)
  const result = await scenario({
    authThrows: true,
    env: { RESEND_API_KEY: '', USAGE_NOTIFY_FROM: '', VAPID_PUBLIC_KEY: Buffer.from(await crypto.subtle.exportKey('raw', vapid.publicKey)).toString('base64url'), VAPID_PRIVATE_KEY: privateKey.d },
    reminder: { enabled: false, pushEnabled: true, pushSubscription: {
      endpoint: 'https://push.example.test/synthetic', keys: { p256dh: Buffer.from(await crypto.subtle.exportKey('raw', receiver.publicKey)).toString('base64url'), auth: Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64url') },
    } },
  })
  assert.equal(result.first.pushSent, 1)
  assert.equal(result.first.emailSent, 0)
  assert.equal(result.first.sent, 1)
  assert.equal(result.calls.some(call => call.url.includes('/auth/v1/admin/')), false)
  assert.equal(result.attempts.length, 0)
})
