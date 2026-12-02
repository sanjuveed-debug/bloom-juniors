export async function emailRequestKey(scope, value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return `${scope}-${[...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('')}`
}

export class EmailLimitError extends Error {}

export async function sendEmailOnce(apiKey, body, key, { db, accountId, kind }) {
  if (!db || !accountId || !['report', 'daily'].includes(kind)) throw new Error('Email ledger is unavailable')
  const now = Date.now()
  const account = await emailRequestKey('account', accountId)
  await db.prepare('DELETE FROM email_requests WHERE request_key IN (SELECT request_key FROM email_requests WHERE created_at < ?1 LIMIT 100)')
    .bind(now - 30 * 86400000).run()
  const reserved = await db.prepare(`INSERT INTO email_requests (request_key, account_hash, kind, created_at)
    SELECT ?1, ?2, ?3, ?4 WHERE (SELECT COUNT(*) FROM email_requests WHERE account_hash = ?2 AND kind = ?3 AND created_at > ?5) < ?6
    ON CONFLICT(request_key) DO NOTHING RETURNING created_at, message_id`)
    .bind(key, account, kind, now, now - 86400000, kind === 'report' ? 3 : 6).first()
  const existing = reserved || await db.prepare('SELECT created_at, message_id FROM email_requests WHERE request_key = ?1 AND account_hash = ?2 AND kind = ?3')
    .bind(key, account, kind).first()
  if (!existing) throw new EmailLimitError('Email limit reached')
  if (existing.message_id) return existing.message_id
  // Provider retry keys last 24 hours; stop uncertain sends before that protection expires.
  if (now - existing.created_at >= 23 * 3600000) throw new Error('Earlier email delivery could not be confirmed')
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error('Email delivery was not accepted')
  const accepted = await response.json().catch(() => null)
  if (typeof accepted?.id !== 'string' || !accepted.id) throw new Error('Email delivery was not confirmed')
  const stored = await db.prepare('UPDATE email_requests SET message_id = ?1 WHERE request_key = ?2 AND account_hash = ?3').bind(accepted.id, key, account).run()
  if (!stored.success || stored.meta?.changes !== 1) throw new Error('Email receipt could not be saved')
  return accepted.id
}

export async function verifiedAccountEmail(url, serviceKey, userId) {
  const response = await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    headers: { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey }, signal: AbortSignal.timeout(8000),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Could not verify reminder recipient')
  const body = await response.json()
  const user = body.user || body
  const email = typeof user.email === 'string' ? user.email.trim() : ''
  return user.id === userId && user.email_confirmed_at && email.includes('@') && !/[\r\n]/.test(email) ? email : null
}
