import test from 'node:test'
import assert from 'node:assert/strict'
import { readRows, readAuthUsers } from '../functions/api/_founder-auth.js'
import { onRequestGet } from '../functions/api/founder-retention.js'
import { onRequestPost } from '../functions/api/founder-reactivation.js'
import { REACTIVATION_CAMPAIGN_ID } from '../src/utils/founderReactivation.js'
import { emailLedger } from './helpers/email-ledger.js'
import { founderRows, founderUsers } from './helpers/founder-source.js'

const env = { SUPABASE_URL: 'https://database.invalid', SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service', FOUNDER_EMAILS: 'founder@example.test', RESEND_API_KEY: 'synthetic-provider', USAGE_NOTIFY_FROM: 'Bloom <bloom@example.test>' }
async function snapshot({ campaign = false, count = 1605, size = 333, repeat = false } = {}) {
  const users = Array.from({ length: count }, (_, i) => ({ id: `11111111-1111-4111-8111-${String(i).padStart(12, '0')}`, email: `family-${i}@real-family.invalid`, created_at: '2026-12-02T08:00:00Z', email_confirmed_at: '2026-12-02T08:00:00Z' }))
  const profiles = users.map((user, i) => ({ id: `child-${String(i).padStart(5, '0')}`, user_id: user.id, age_group: 'early', created_at: user.created_at }))
  const guardians = users.map(user => ({ user_id: user.id, email: user.email, registered_at: user.created_at }))
  const progress = profiles.map((profile, i) => ({ user_id: profile.user_id, profile_id: profile.id, updated_at: '2026-11-01T12:00:00Z', progress: {
    sessions: i >= count - 8 ? [{ module: 'phonics', date: Date.parse('2026-08-01T12:00:00Z') }] : [], returnReminder: { enabled: true },
  } }))
  const calls = [], sent = [], original = globalThis.fetch
  globalThis.fetch = async (href, init = {}) => {
    const url = new URL(href)
    calls.push({ url, init })
    if (url.pathname === '/auth/v1/user') return Response.json({ id: 'founder', email: 'founder@example.test' })
    if (url.pathname.startsWith('/auth/v1/admin/users/')) return Response.json(users.find(user => url.pathname.endsWith(user.id)))
    if (url.pathname === '/auth/v1/admin/users') {
      const page = Number(url.searchParams.get('page'))
      return founderUsers(users.slice((page - 1) * size, page * size), users.length)
    }
    if (url.hostname === 'api.resend.com') { sent.push(init.body); return Response.json({ id: `synthetic-message-${sent.length}` }) }
    if (init.method === 'PATCH') {
      const row = progress.find(row => url.searchParams.get('profile_id') === `eq.${row.profile_id}`)
      assert.equal(url.searchParams.get('updated_at'), `eq.${row.updated_at}`)
      Object.assign(row, JSON.parse(init.body))
      return Response.json([row])
    }
    assert.equal(init.headers.Prefer, 'count=exact')
    assert.equal(init.redirect, 'manual')
    assert.ok(init.signal)
    const table = url.pathname.split('/').at(-1)
    let rows = table === 'child_profiles' ? profiles : table === 'guardian_profiles' ? guardians : progress
    if (table === 'child_progress') {
      assert.equal(url.searchParams.get('order'), 'user_id.asc,profile_id.asc')
      const cursor = url.searchParams.get('or')
      if (cursor) {
        const user = cursor.match(/user_id\.gt\."([^"]+)"/)[1]
        const profile = cursor.match(/profile_id\.gt\."([^"]+)"/)[1]
        rows = rows.filter(row => row.user_id > user || (row.user_id === user && row.profile_id > profile))
      }
    } else {
      const key = table === 'child_profiles' ? 'id' : 'user_id'
      const after = url.searchParams.get('or')
      if (after) rows = rows.filter(row => row[key] > JSON.parse(after.slice(`(${key}.gt.`.length, -1)))
    }
    const page = repeat && table === 'child_profiles' && rows.length < count ? profiles.slice(0, size) : rows.slice(0, size)
    return founderRows(page, rows.length)
  }
  try {
    const request = new Request(`https://bloomjuniors.com/api/${campaign ? 'founder-reactivation' : 'founder-retention?signupSince=2026-12-02'}`, {
      method: campaign ? 'POST' : 'GET', headers: { Authorization: 'Bearer synthetic', 'Content-Type': 'application/json' },
      ...(campaign ? { body: JSON.stringify({ campaignId: REACTIVATION_CAMPAIGN_ID, confirm: 'send' }) } : {}),
    })
    const response = await (campaign ? onRequestPost : onRequestGet)({ request, env: { ...env, EMAIL_LEDGER: emailLedger() } })
    await new Promise(resolve => setTimeout(resolve, 0))
    return { status: response.status, body: await response.json(), calls, sent }
  } finally { globalThis.fetch = original }
}

test('full report reaches families and activity beyond the first 1,000 rows despite a smaller server page cap', async () => {
  const result = await snapshot()
  assert.equal(result.status, 200)
  assert.equal(result.body.summary.totalProfiles, 1605)
  assert.equal(result.body.summary.totalAuthAccounts, 1605)
  assert.equal(result.body.summary.totalFamilyAccounts, 1605)
  assert.equal(result.body.summary.firstMission, 8)
  assert.equal(result.calls.length, 21, '20 source pages and one founder authentication')
  assert.deepEqual(result.sent, [])
  assert.equal(JSON.stringify(result.body).includes('real-family.invalid'), false)
})

test('campaign loads its complete audience before its bounded send and stays below 50 external requests', async () => {
  const result = await snapshot({ campaign: true })
  assert.equal(result.status, 200)
  assert.equal(result.body.eligible, 8)
  assert.equal(result.body.sent, 8)
  assert.equal(result.calls.length, 45)
  assert.equal(result.sent.length, 8)
})

test('exhausted or repeated source pages never produce partial totals or start a campaign', async () => {
  for (const options of [{ count: 1605, size: 100 }, { repeat: true }]) {
    for (const campaign of [false, true]) {
      const result = await snapshot({ ...options, campaign })
      assert.equal(result.status, 502)
      assert.equal(result.body.summary, undefined)
      assert.equal(result.body.eligible, undefined)
      assert.deepEqual(result.sent, [])
      assert.ok(result.calls.length <= 21)
      if (!campaign) {
        assert.match(result.body.error, /No partial totals/)
        assert.match(result.body.diagnostic, /^(child_profiles|child_progress|guardian_profiles|auth_accounts):(incomplete_page|invalid_identity|repeated_page|read_limit|source_http_error|invalid_json|source_unavailable)$/)
      }
    }
  }
})

async function pages(responses, read) {
  const original = globalThis.fetch, urls = []
  globalThis.fetch = async url => { urls.push(new URL(url)); return responses.shift() }
  try { return await read(urls) } finally { globalThis.fetch = original }
}

test('cursor quoting preserves punctuation and account mapping excludes unneeded Auth fields', async () => {
  const id = 'a,"\\child'
  await pages([founderRows([{ id }], 2), founderRows([{ id: 'z' }], 1)], async urls => {
    const rows = await readRows(env.SUPABASE_URL, 'synthetic', 'child_profiles', 'id', { remaining: 2 })
    assert.equal(rows.length, 2)
    assert.equal(urls[1].searchParams.get('or'), `(id.gt.${JSON.stringify(id)})`)
  })
  await pages([founderUsers([{ id: 'a', email: 'synthetic@example.test', email_confirmed_at: '2026-01-01', password_hash: 'excluded' }], 2), founderUsers([{ id: 'b' }], 2)], async () => {
    const users = await readAuthUsers(env.SUPABASE_URL, 'synthetic', { remaining: 2 })
    assert.equal(users.length, 2)
    assert.equal(users[0].password_hash, undefined)
    assert.equal(users[0].email_confirmed_at, '2026-01-01')
  })
})

test('missing/malformed metadata, changing counts and duplicate Auth users fail instead of becoming zero totals', async () => {
  const invalidRows = [Response.json([]), Response.json({}), new Response('bad-json'), founderRows([], 1), Response.json([], { headers: { 'Content-Range': '0-0/0' } })]
  for (const response of invalidRows) await pages([response], async () => assert.rejects(readRows(env.SUPABASE_URL, 'synthetic', 'child_profiles', 'id', { remaining: 1 })))
  await pages([founderRows([{ id: 'a' }], 3), founderRows([{ id: 'b' }], 1)], async () => assert.rejects(readRows(env.SUPABASE_URL, 'synthetic', 'child_profiles', 'id', { remaining: 2 })))
  for (const responses of [[Response.json({ users: [] })], [founderUsers([{ id: 'a' }], 2), founderUsers([{ id: 'a' }], 2)], [founderUsers([{ id: 'a' }], 2), founderUsers([{ id: 'b' }], 3)]]) {
    await pages(responses, async () => assert.rejects(readAuthUsers(env.SUPABASE_URL, 'synthetic', { remaining: 2 })))
  }
})

test('a verified empty page remains a legitimate empty snapshot', async () => {
  await pages([founderRows([])], async () => assert.deepEqual(await readRows(env.SUPABASE_URL, 'synthetic', 'child_profiles', 'id', { remaining: 1 }), []))
  await pages([founderUsers([])], async () => assert.deepEqual(await readAuthUsers(env.SUPABASE_URL, 'synthetic', { remaining: 1 }), []))
})

test('source reads use the Workers-supported manual mode and reject redirects without following them', async () => {
  const original = globalThis.fetch
  let calls = 0
  globalThis.fetch = async (_url, init) => {
    calls++
    assert.equal(init.redirect, 'manual')
    return new Response(null, { status: 302, headers: { Location: 'https://untrusted.invalid' } })
  }
  try {
    await assert.rejects(readRows(env.SUPABASE_URL, 'synthetic', 'child_profiles', 'id', { remaining: 1 }), /Founder source read failed/)
    await assert.rejects(readAuthUsers(env.SUPABASE_URL, 'synthetic', { remaining: 1 }), /Founder source read failed/)
    assert.equal(calls, 2)
  } finally { globalThis.fetch = original }
})
