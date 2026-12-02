import test from 'node:test'
import assert from 'node:assert/strict'
import { onRequest } from '../functions/api/weekly-digest.js'
import { emailLedger } from './helpers/email-ledger.js'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { normalizeStoryAdventure, applyStoryAdventure } from '../src/utils/storyAdventure.js'

const env = { SUPABASE_URL: 'https://auth.invalid', SUPABASE_SERVICE_ROLE_KEY: 'mock-service', RESEND_API_KEY: 'mock-email', USAGE_NOTIFY_FROM: 'Bloom <bloom@example.test>' }
const user = { id: '11111111-1111-4111-8111-111111111111', email: 'parent@example.test', email_confirmed_at: '2026-12-01' }
const module = { label: 'Number World', emoji: '🔢', color: '#F59E0B', sessions: 1, accuracy: 80, stars: 3 }
const payload = { parentEmail: user.email, childName: 'Synthetic child', period: 'Nov 25 – Dec 2', stats: { stars: 3, minutes: 2, sessions: 1 }, modules: [module], topModule: module, streakDays: 1 }

async function exercise(body = payload, options = {}) {
  const original = globalThis.fetch, calls = []
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init })
    if (url.endsWith('/auth/v1/user')) {
      if (options.authThrows) throw Error('private auth failure')
      return Response.json(options.user || user, { status: options.authStatus || 200 })
    }
    assert.equal(url, 'https://api.resend.com/emails')
    if (options.emailThrows) throw Error('private upstream failure')
    return Response.json(options.emailBody || { id: 'synthetic-message' }, { status: options.emailStatus || 200 })
  }
  try {
    const request = new Request('https://bloomjuniors.com/api/weekly-digest', {
      method: 'POST', headers: { ...(options.token === false ? {} : { Authorization: 'Bearer synthetic-token' }), 'Content-Type': 'application/json' },
      body: options.raw ?? JSON.stringify(body),
    })
    const response = await onRequest({ request, env: { ...env, EMAIL_LEDGER: emailLedger(), ...options.env } })
    return { status: response.status, body: await response.json(), calls }
  } finally { globalThis.fetch = original }
}

test('email reports require a current authenticated and verified account', async () => {
  for (const [options, status] of [[{ token: false }, 401], [{ authStatus: 401 }, 401], [{ authThrows: true }, 503], [{ user: { ...user, email_confirmed_at: null } }, 403]]) {
    const result = await exercise(payload, options)
    assert.equal(result.status, status)
    assert.equal(result.calls.some(c => c.url.includes('resend')), false)
  }
})

test('report recipient is bound to the verified email, never an arbitrary supplied address', async () => {
  assert.equal((await exercise({ ...payload, parentEmail: 'someone-else@example.test' })).status, 403)
  const result = await exercise({ ...payload, parentEmail: ' PARENT@example.test ' })
  assert.equal(result.status, 200)
  assert.deepEqual(result.body, { ok: true })
  assert.deepEqual(JSON.parse(result.calls[1].init.body).to, [user.email])
})

test('untrusted email fields reject HTML/style injection, non-numeric scores, excessive or malformed bodies', async () => {
  const cases = [null, [], { ...payload, modules: {} }, { ...payload, modules: Array(33).fill(module) },
    { ...payload, stats: { ...payload.stats, stars: '<img src=x>' } },
    { ...payload, topModule: { ...module, color: '#fff; background:url(https://evil.invalid)' } },
    { ...payload, streakDays: -1 }, { ...payload, childName: 'Injected\nSubject' }, { ...payload, type: 'unknown' }]
  for (const body of cases) {
    const result = await exercise(body)
    assert.equal(result.status, 400)
    assert.equal(result.calls.length, 1)
  }
  assert.equal((await exercise(payload, { raw: '{' })).status, 400)
  assert.equal((await exercise(payload, { raw: ' '.repeat(32769) })).status, 413)
  const escaped = await exercise({ ...payload, topModule: { ...module, emoji: '<img src=x>' } })
  assert.ok(JSON.parse(escaped.calls[1].init.body).html.includes('&lt;img src=x&gt;'))
})

test('missing email settings, rejected sends and outages never claim success or leak upstream details', async () => {
  for (const [options, status] of [[{ env: { RESEND_API_KEY: '' } }, 503], [{ emailStatus: 429 }, 502], [{ emailThrows: true }, 502], [{ emailBody: {} }, 502]]) {
    const result = await exercise(payload, options)
    assert.equal(result.status, status)
    assert.equal(result.body.ok, undefined)
    assert.equal(JSON.stringify(result.body).includes('private'), false)
  }
  const nudge = await exercise({ parentEmail: user.email, childName: 'Synthetic child', type: 'nudge' })
  assert.equal(nudge.status, 202)
  assert.equal(nudge.body.ok, false)
  assert.equal(nudge.calls.length, 1, 'older cached clients cannot send an unverified inactivity claim')
})

test('report endpoint shares an account quota across changed payloads and returns an explicit limit response', async () => {
  const db = emailLedger()
  for (let i = 0; i < 3; i++) assert.equal((await exercise({ ...payload, childName: `Synthetic ${i}` }, { env: { EMAIL_LEDGER: db } })).status, 200)
  const limited = await exercise({ ...payload, childName: 'Another child' }, { env: { EMAIL_LEDGER: db } })
  assert.equal(limited.status, 429)
  assert.match(limited.body.error, /limit reached/)
  assert.equal(limited.calls.length, 1, 'only identity verification, no provider send')
  const duplicate = await exercise({ ...payload, childName: 'Synthetic 0' }, { env: { EMAIL_LEDGER: db } })
  assert.equal(duplicate.status, 200)
  assert.equal(duplicate.calls.length, 1)
})

function clientHarness() {
  const source = readFileSync(new URL('../src/utils/weeklyDigest.js', import.meta.url), 'utf8').replace(/^import .*\r?\n/gm, '').replace(/^export /gm, '')
  const storage = new Map(), requests = []
  let response = { ok: false, skipped: true }, token = 'synthetic-token', hold
  const context = vm.createContext({
    Date, JSON, Set, sessionAccuracy: () => 80, normalizeStoryAdventure,
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    supabase: { auth: { getSession: async () => ({ data: { session: token ? { access_token: token } : null } }) } },
    fetch: async (url, init) => { requests.push({ url, init }); if (hold) await hold; return { ok: true, json: async () => response } },
  })
  vm.runInContext(source, context)
  return { storage, requests, context, setResponse: value => { response = value }, setToken: value => { token = value }, setHold: value => { hold = value } }
}

test('client rejects a skipped success response and records only a confirmed successful weekly send', async () => {
  const h = clientHarness()
  const args = { profileId: 'synthetic', progress: { sessions: [{ module: 'reading', date: Date.now() }] }, profileName: 'Synthetic child', parentEmail: user.email }
  h.storage.set('bj_digest_optin_synthetic', 'true')
  assert.equal(await h.context.sendAutoDigest(args), false)
  assert.equal(h.storage.has('bj_digest_sent_synthetic'), false)
  h.setResponse({ ok: true })
  assert.equal(await h.context.sendAutoDigest(args), true)
  assert.ok(h.storage.get('bj_digest_sent_synthetic'))
  assert.equal(h.requests.at(-1).init.headers.Authorization, 'Bearer synthetic-token')
  const before = h.requests.length
  assert.equal(await h.context.sendAutoDigest(args), false)
  assert.equal(h.requests.length, before)
  h.setToken(null)
  assert.equal(await h.context.sendDigestEmail(payload), false)
  assert.equal(h.requests.length, before)
})

test('concurrent profile mounts send one request and failed sends remain retryable', async () => {
  const h = clientHarness(), args = { profileId: 'synthetic', progress: { sessions: [{ date: Date.now() }] }, parentEmail: user.email }
  h.storage.set('bj_digest_optin_synthetic', 'true')
  let release
  h.setHold(new Promise(resolve => { release = resolve }))
  const first = h.context.sendAutoDigest(args)
  assert.equal(await h.context.sendAutoDigest(args), false)
  release()
  await first
  assert.equal(h.requests.length, 1)
  assert.equal(JSON.parse(h.requests[0].init.body).type, undefined)
  assert.equal(h.storage.has('bj_digest_sent_synthetic'), false)
  h.setResponse({ ok: true })
  assert.equal(await h.context.sendAutoDigest(args), true)
  assert.equal(h.requests.length, 2)
})

test('no known activity never triggers an automatic inactivity message or advances the report date', async () => {
  const h = clientHarness()
  h.storage.set('bj_digest_optin_synthetic', 'true')
  assert.equal(await h.context.sendAutoDigest({ profileId: 'synthetic', progress: {}, parentEmail: user.email }), false)
  assert.equal(h.requests.length, 0)
  assert.equal(h.storage.has('bj_digest_sent_synthetic'), false)
})

test('a recent story-only visit produces a story report with no invented sessions or accuracy', async () => {
  const h = clientHarness()
  h.storage.set('bj_digest_optin_synthetic', 'true')
  h.setResponse({ ok: true })
  let progress = applyStoryAdventure({}, { type: 'START', mode: 'watch' })
  for (let i = 0; i < 8; i++) progress = applyStoryAdventure(progress, { type: 'NEXT' })
  assert.equal(await h.context.sendAutoDigest({ profileId: 'synthetic', progress, profileName: 'Synthetic child', parentEmail: user.email }), true)
  const report = JSON.parse(h.requests[0].init.body)
  assert.deepEqual(report.story, { mode: 'watch', scene: 8, complete: true })
  assert.equal(report.stats.sessions, 0)
  assert.equal(report.modules.length, 0)
  assert.equal(report.type, undefined)
  const accepted = await exercise(report)
  assert.equal(accepted.status, 200)
  const html = JSON.parse(accepted.calls[1].init.body).html
  assert.ok(html.includes('Saved story activity, not reading accuracy'))
  assert.ok(html.includes('Reached the ending'))
  assert.equal(html.includes('Module breakdown'), false)
  assert.equal(html.includes('Stars earned'), false, 'story-only reports lead with the story instead of a misleading zero-score dashboard')
})

test('identical reports reuse a provider key, changed content uses a different key, and invalid story fields are rejected', async () => {
  const a = await exercise(), b = await exercise(), changed = await exercise({ ...payload, childName: 'Another synthetic child' })
  const key = result => result.calls[1].init.headers['Idempotency-Key']
  assert.match(key(a), /^weekly-report-[a-f0-9]{64}$/)
  assert.equal(key(a), key(b))
  assert.notEqual(key(a), key(changed))
  assert.equal((await exercise({ ...payload, story: { mode: 'watch', scene: '<img>', complete: true } })).status, 400)
})
