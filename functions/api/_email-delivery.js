export async function emailRequestKey(scope, value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return `${scope}-${[...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('')}`
}

// shortcut: provider keys expire after 24 hours; use a server ledger for longer deduplication and quotas.
export async function sendEmailOnce(apiKey, body, key) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error('Email delivery was not accepted')
  const accepted = await response.json().catch(() => null)
  if (typeof accepted?.id !== 'string' || !accepted.id) throw new Error('Email delivery was not confirmed')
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
