import test from 'node:test'
import assert from 'node:assert/strict'
import { emailLedger } from './helpers/email-ledger.js'
import { sendEmailOnce, EmailLimitError } from '../functions/api/_email-delivery.js'

async function exercise(run) {
  const db = emailLedger(), requests = [], accepted = new Map()
  const originalFetch = globalThis.fetch, originalNow = Date.now
  let now = 1800000000000
  Date.now = () => now
  globalThis.fetch = async (url, init) => {
    assert.equal(url, 'https://api.resend.com/emails')
    const key = init.headers['Idempotency-Key']
    requests.push(key)
    if (!accepted.has(key)) accepted.set(key, `message-${accepted.size}`)
    return Response.json({ id: accepted.get(key) })
  }
  const send = (key, accountId = 'synthetic-account', kind = 'report', ledger = db) => sendEmailOnce('synthetic-provider-key', { to: ['synthetic@example.test'] }, key, { db: ledger, accountId, kind })
  try { await run({ db, send, requests, accepted, advance: ms => { now += ms } }) }
  finally { globalThis.fetch = originalFetch; Date.now = originalNow; db.sqlite.close() }
}

test('atomic report quota bounds concurrent different requests across devices and permits the next rolling window', async () => {
  await exercise(async ({ send, requests, advance, db }) => {
    const results = await Promise.allSettled(Array.from({ length: 12 }, (_, i) => send(`report-${i}`)))
    assert.equal(results.filter(result => result.status === 'fulfilled').length, 3)
    assert.ok(results.filter(result => result.status === 'rejected').every(result => result.reason instanceof EmailLimitError))
    assert.equal(requests.length, 3)
    assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM email_requests').get().n, 3)
    await send('another-account-report', 'another-account')
    advance(86400001)
    await send('next-window')
    assert.equal(requests.length, 5)
  })
})

test('daily and report budgets are independent and changing children cannot bypass the daily account limit', async () => {
  await exercise(async ({ send, requests }) => {
    for (let i = 0; i < 6; i++) await send(`child-${i}`, 'same-parent', 'daily')
    await assert.rejects(send('child-seven', 'same-parent', 'daily'), EmailLimitError)
    await send('report', 'same-parent', 'report')
    assert.equal(requests.length, 7)
  })
})

test('confirmed duplicate requests avoid the provider even after its 24-hour retry protection expires', async () => {
  await exercise(async ({ send, requests, advance, db }) => {
    const receipt = await send('stable-key')
    advance(2 * 86400000)
    assert.equal(await send('stable-key'), receipt)
    assert.equal(requests.length, 1)
    const record = db.sqlite.prepare('SELECT * FROM email_requests').get()
    assert.equal(record.account_hash.includes('synthetic-account'), false)
    assert.deepEqual(Object.keys(record), ['request_key', 'account_hash', 'kind', 'created_at', 'message_id'])
  })
})

test('lost receipt writes retry the same provider key and stop uncertain retries before 24 hours', async () => {
  await exercise(async ({ send, requests, accepted, advance, db }) => {
    const unavailable = { prepare(sql) {
      if (sql.startsWith('UPDATE')) return { bind: () => ({ run: async () => { throw Error('Synthetic receipt outage') } }) }
      return db.prepare(sql)
    } }
    await assert.rejects(send('uncertain', 'parent', 'report', unavailable))
    await send('uncertain', 'parent')
    assert.deepEqual(requests, ['uncertain', 'uncertain'])
    assert.equal(accepted.size, 1)
    await assert.rejects(send('still-uncertain', 'parent', 'report', unavailable))
    advance(23 * 3600000)
    const before = requests.length
    await assert.rejects(send('still-uncertain', 'parent'), /could not be confirmed/)
    assert.equal(requests.length, before)
  })
})

test('missing ledger fails closed and old records are removed without storing message contents', async () => {
  await exercise(async ({ send, requests, advance, db }) => {
    await assert.rejects(send('no-binding', 'parent', 'report', null), /unavailable/)
    assert.equal(requests.length, 0)
    await send('old')
    advance(31 * 86400000)
    await send('new')
    assert.equal(db.sqlite.prepare('SELECT COUNT(*) AS n FROM email_requests').get().n, 1)
  })
})

test('an unconfirmed receipt update cannot report successful delivery', async () => {
  await exercise(async ({ send, db }) => {
    const unchanged = { prepare(sql) {
      if (sql.startsWith('UPDATE')) return { bind: () => ({ run: async () => ({ success: true, meta: { changes: 0 } }) }) }
      return db.prepare(sql)
    } }
    await assert.rejects(send('no-receipt-row', 'parent', 'report', unchanged), /receipt could not be saved/)
    assert.equal(db.sqlite.prepare('SELECT message_id FROM email_requests').get().message_id, null)
  })
})
