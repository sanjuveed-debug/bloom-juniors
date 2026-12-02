import test from 'node:test'
import assert from 'node:assert/strict'

import {
  buildReactivationCandidates,
  markReactivationSent,
  REACTIVATION_CAMPAIGN_ID,
} from '../src/utils/founderReactivation.js'
import { onRequestPost } from '../functions/api/founder-reactivation.js'
import { emailLedger } from './helpers/email-ledger.js'

const now = new Date('2026-08-05T12:00:00Z')
const day = offset => now.getTime() + offset * 86400000

function dataSet() {
  return {
    profiles: [
      { id: 'eligible-child', user_id: 'eligible-family', name: 'Asha', age_group: 'early' },
      { id: 'disabled-child', user_id: 'disabled-family', name: 'Ben', age_group: 'early' },
      { id: 'test-child', user_id: 'test-family', name: 'Test', age_group: 'early' },
    ],
    progressRows: [
      {
        profile_id: 'eligible-child', user_id: 'eligible-family', updated_at: new Date(day(-5)).toISOString(),
        progress: { sessions: [{ module: 'phonics', date: day(-5) }], returnReminder: { enabled: true } },
      },
      {
        profile_id: 'disabled-child', user_id: 'disabled-family',
        progress: { sessions: [{ module: 'phonics', date: day(-5) }], returnReminder: { enabled: false } },
      },
      {
        profile_id: 'test-child', user_id: 'test-family',
        progress: { sessions: [{ module: 'phonics', date: day(-5) }], returnReminder: { enabled: true } },
      },
    ],
    guardians: [
      { user_id: 'eligible-family', email: 'parent@example.com' },
      { user_id: 'disabled-family', email: 'disabled@example.com' },
      { user_id: 'test-family', email: 'sanju.veed+uat@gmail.com' },
    ],
    authUsers: [
      { id: 'eligible-family', email: 'parent@example.com', email_confirmed_at: new Date(day(-10)).toISOString() },
      { id: 'disabled-family', email: 'disabled@example.com', email_confirmed_at: new Date(day(-10)).toISOString() },
      { id: 'test-family', email: 'sanju.veed+uat@gmail.com', email_confirmed_at: new Date(day(-10)).toISOString() },
    ],
  }
}

test('reactivation candidates require consent, inactivity, and a real family account', () => {
  const source = dataSet()
  const candidates = buildReactivationCandidates(source, { now })
  assert.equal(candidates.length, 1)
  assert.equal(candidates[0].profile.id, 'eligible-child')

  source.progressRows[0].progress = markReactivationSent(source.progressRows[0].progress, {
    campaignId: REACTIVATION_CAMPAIGN_ID,
    sentAt: now.getTime(),
  })
  assert.equal(buildReactivationCandidates(source, { now }).length, 0)
})

test('campaign candidates use only confirmed account email and never editable guardian addresses', () => {
  const source = dataSet()
  source.guardians[0].email = 'edited-unverified@example.invalid'
  assert.equal(buildReactivationCandidates(source, { now })[0].email, 'parent@example.com')
  for (const change of [
    user => { user.email_confirmed_at = null },
    user => { user.email = 'bad\r\naddress@example.com' },
    user => { user.email = '' },
  ]) {
    const invalid = dataSet()
    change(invalid.authUsers[0])
    assert.equal(buildReactivationCandidates(invalid, { now }).length, 0)
  }
  source.authUsers = []
  assert.equal(buildReactivationCandidates(source, { now }).length, 0)
})

async function safetyScenario(options = {}) {
  const source = dataSet(), attempts = [], original = globalThis.fetch
  for (let i = 1; i < (options.families || 1); i++) {
    const userId = `synthetic-family-${i}`, profileId = `synthetic-child-${i}`
    source.profiles.push({ ...source.profiles[0], id: profileId, user_id: userId })
    source.progressRows.push({ ...structuredClone(source.progressRows[0]), profile_id: profileId, user_id: userId })
    source.guardians.push({ user_id: userId, email: `edited-${i}@example.invalid` })
    source.authUsers.push({ ...source.authUsers[0], id: userId, email: `parent-${i}@example.test` })
  }
  const row = source.progressRows[0]
  if (options.childName) source.profiles[0].name = options.childName
  row.progress.totalStars = 10
  source.guardians[0].email = 'edited-unverified@example.invalid'
  const env = { SUPABASE_URL: 'https://auth.invalid', SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service', FOUNDER_EMAILS: 'founder@example.com', RESEND_API_KEY: 'synthetic-email', USAGE_NOTIFY_FROM: 'Bloom <bloom@example.test>', EMAIL_LEDGER: emailLedger() }
  let patches = 0
  let requests = 0
  const requestCounts = []
  globalThis.fetch = async (href, init = {}) => {
    requests++
    const url = new URL(href)
    if (url.pathname === '/auth/v1/user') return Response.json({ id: 'founder', email: 'founder@example.com' })
    if (url.pathname.includes('/auth/v1/admin/users/')) {
      if (options.deleted) return Response.json({}, { status: 404 })
      const user = source.authUsers.find(user => url.pathname.endsWith(`/${user.id}`))
      return Response.json({ ...user, email: 'fresh-verified@example.test', ...(options.unconfirmed ? { email_confirmed_at: null } : {}) })
    }
    if (url.pathname === '/auth/v1/admin/users') return Response.json({ users: source.authUsers })
    if (url.pathname.endsWith('/child_profiles')) return Response.json(source.profiles)
    if (url.pathname.endsWith('/guardian_profiles')) return Response.json(source.guardians)
    if (url.pathname.endsWith('/child_progress') && init.method !== 'PATCH') return Response.json(structuredClone(source.progressRows))
    if (url.hostname === 'api.resend.com') {
      attempts.push({ key: init.headers['Idempotency-Key'], body: JSON.parse(init.body) })
      if (options.concurrentEdit) { row.progress.totalStars = 99; row.updated_at = '2026-12-01T12:00:00Z' }
      return Response.json(options.noReceipt ? {} : { id: 'synthetic-message' })
    }
    if (init.method === 'PATCH') {
      patches++
      if (options.failFirstPatch && patches === 1) return Response.json({}, { status: 503 })
      const target = source.progressRows.find(item => url.searchParams.get('profile_id') === `eq.${item.profile_id}`)
      if (url.searchParams.get('updated_at') !== `eq.${target.updated_at}`) return Response.json([])
      Object.assign(target, JSON.parse(init.body))
      return Response.json([target])
    }
    throw Error('Unexpected synthetic request')
  }
  const run = async () => {
    requests = 0
    const response = await onRequestPost({ env, request: new Request('https://app.test/api/founder-reactivation', {
      method: 'POST', headers: { Authorization: 'Bearer synthetic', 'Content-Type': 'application/json' }, body: JSON.stringify({ campaignId: REACTIVATION_CAMPAIGN_ID, confirm: 'send' }),
    }) })
    assert.equal(response.status, 200)
    requestCounts.push(requests)
    return response.json()
  }
  try { const first = await run(); return { first, second: options.retry ? await run() : null, attempts, row, patches, requestCounts } }
  finally { globalThis.fetch = original }
}

test('a campaign receipt cannot overwrite a concurrent learning award', async () => {
  const result = await safetyScenario({ concurrentEdit: true })
  assert.equal(result.first.accepted, 1)
  assert.equal(result.first.sent, 0)
  assert.equal(result.first.failed, 1)
  assert.equal(result.row.progress.totalStars, 99)
  assert.equal(result.row.progress.returnReminder.reactivationSentAt, undefined)
  assert.equal(result.attempts[0].body.to[0], 'fresh-verified@example.test')
})

test('campaign retry after a failed progress write uses the saved receipt without another provider request', async () => {
  const result = await safetyScenario({ failFirstPatch: true, retry: true })
  assert.equal(result.first.accepted, 1)
  assert.equal(result.first.sent, 0)
  assert.equal(result.second.sent, 1)
  assert.equal(result.attempts.length, 1)
  assert.equal(result.row.progress.returnReminder.reactivationCampaign, REACTIVATION_CAMPAIGN_ID)
})

test('deleted/unconfirmed accounts and missing provider receipts cannot record a campaign delivery', async () => {
  for (const options of [{ deleted: true }, { unconfirmed: true }, { noReceipt: true }]) {
    const result = await safetyScenario(options)
    assert.equal(result.first.accepted, 0)
    assert.equal(result.first.sent, 0)
    assert.equal(result.first.failed, 1)
    assert.equal(result.patches, 0)
    assert.equal(result.attempts.length, options.noReceipt ? 1 : 0)
  }
})

test('confirmed campaign batches are bounded and later families remain eligible for the next review', async () => {
  const result = await safetyScenario({ families: 12, retry: true })
  assert.equal(result.first.eligible, 12)
  assert.equal(result.first.attempted, 8)
  assert.equal(result.first.sent, 8)
  assert.equal(result.second.eligible, 4)
  assert.equal(result.second.sent, 4)
  assert.equal(result.attempts.length, 12)
  assert.equal(new Set(result.attempts.map(item => item.key)).size, 12)
  assert.ok(result.requestCounts.every(count => count <= 29))
})

test('campaign child names cannot add subject lines or inject HTML', async () => {
  const result = await safetyScenario({ childName: '<img src=x>\r\nInjected' })
  assert.equal(result.first.sent, 1)
  assert.equal(/[\r\n]/.test(result.attempts[0].body.subject), false)
  assert.ok(result.attempts[0].body.html.includes('&lt;img src=x&gt;'))
})

test('founder reactivation endpoint sends once and returns aggregate results only', async () => {
  const source = dataSet()
  const env = {
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'service',
    FOUNDER_EMAILS: 'founder@example.com',
    RESEND_API_KEY: 'resend-key',
    EMAIL_LEDGER: emailLedger(),
    USAGE_NOTIFY_FROM: 'Bloom <hello@example.com>',
  }
  const sentEmails = []
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (url, options = {}) => {
    const value = String(url)
    if (value.includes('/auth/v1/user') && !value.includes('/admin/')) {
      return new Response(JSON.stringify({ id: 'founder', email: 'founder@example.com' }))
    }
    if (value.includes('/auth/v1/admin/users/eligible-family')) return Response.json(source.authUsers[0])
    if (value.includes('/auth/v1/admin/users')) return Response.json({ users: source.authUsers })
    if (value.includes('/child_profiles')) return new Response(JSON.stringify(source.profiles))
    if (value.includes('/guardian_profiles')) return new Response(JSON.stringify(source.guardians))
    if (value.includes('/child_progress') && options.method === 'PATCH') {
      const patch = JSON.parse(options.body)
      assert.equal(new URL(value).searchParams.get('updated_at'), `eq.${source.progressRows[0].updated_at}`)
      assert.equal(options.headers.Prefer, 'return=representation')
      Object.assign(source.progressRows[0], patch)
      return Response.json([source.progressRows[0]])
    }
    if (value.includes('/child_progress')) return new Response(JSON.stringify(source.progressRows))
    if (value === 'https://api.resend.com/emails') {
      sentEmails.push({ headers: options.headers, body: JSON.parse(options.body) })
      return new Response(JSON.stringify({ id: 'email-1' }), { status: 200 })
    }
    throw new Error(`Unexpected request: ${value}`)
  }

  const makeRequest = () => new Request('https://app.test/api/founder-reactivation', {
    method: 'POST',
    headers: { Authorization: 'Bearer founder-token', 'Content-Type': 'application/json' },
    body: JSON.stringify({ campaignId: REACTIVATION_CAMPAIGN_ID, confirm: 'send' }),
  })
  try {
    const first = await onRequestPost({ request: makeRequest(), env })
    assert.equal(first.status, 200)
    assert.deepEqual(await first.json(), {
      ok: true,
      campaignId: REACTIVATION_CAMPAIGN_ID,
      eligible: 1,
      attempted: 1,
      accepted: 1,
      sent: 1,
      failed: 0,
    })
    assert.equal(sentEmails.length, 1)
    assert.equal(sentEmails[0].body.to[0], 'parent@example.com')
    assert.match(sentEmails[0].headers['Idempotency-Key'], /^reactivation-[a-f0-9]{64}$/)

    const second = await onRequestPost({ request: makeRequest(), env })
    assert.equal(second.status, 200)
    assert.equal((await second.json()).sent, 0)
    assert.equal(sentEmails.length, 1)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('founder reactivation endpoint requires authentication and explicit confirmation', async () => {
  const env = {
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'service',
    FOUNDER_EMAILS: 'founder@example.com',
    RESEND_API_KEY: 'resend-key',
    USAGE_NOTIFY_FROM: 'Bloom <hello@example.com>',
  }
  const unauthorized = await onRequestPost({
    request: new Request('https://app.test/api/founder-reactivation', { method: 'POST' }),
    env,
  })
  assert.equal(unauthorized.status, 401)

  const originalFetch = globalThis.fetch
  globalThis.fetch = async url => {
    if (String(url).includes('/auth/v1/user')) {
      return new Response(JSON.stringify({ id: 'founder', email: 'founder@example.com' }))
    }
    throw new Error('Data should not be read without confirmation')
  }
  try {
    const response = await onRequestPost({
      request: new Request('https://app.test/api/founder-reactivation', {
        method: 'POST',
        headers: { Authorization: 'Bearer founder-token', 'Content-Type': 'application/json' },
        body: '{}',
      }),
      env,
    })
    assert.equal(response.status, 400)
  } finally {
    globalThis.fetch = originalFetch
  }
})
