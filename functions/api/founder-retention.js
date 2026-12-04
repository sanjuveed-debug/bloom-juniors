import { buildFounderRetentionReport, isValidSignupSince } from '../../src/utils/founderRetention.js'
import { authenticateFounder, FOUNDER_READ_LIMIT, json, readAuthUsers, readRows } from './_founder-auth.js'

function safeTimezone(value) {
  const timezone = String(value || 'UTC').slice(0, 80)
  try {
    new Intl.DateTimeFormat('en', { timeZone: timezone }).format()
    return timezone
  } catch {
    return 'UTC'
  }
}

export async function onRequestGet({ request, env }) {
  const auth = await authenticateFounder(request, env)
  if (auth.error) return auth.error
  const { supabaseUrl, serviceKey } = auth

  const url = new URL(request.url)
  const timezone = safeTimezone(url.searchParams.get('timezone'))
  const requestedRange = Number(url.searchParams.get('days')) || 30
  const rangeDays = [7, 30, 90].includes(requestedRange) ? requestedRange : 30
  const signupSince = url.searchParams.get('signupSince') || ''
  if (!isValidSignupSince(signupSince)) return json({ error: 'Choose a valid signup date (YYYY-MM-DD)' }, 400)

  const budget = { remaining: FOUNDER_READ_LIMIT }
  let failedSource = '', failure = ''
  const read = (source, promise) => promise.catch(error => {
    const message = String(error?.message || '')
    const reason = message.startsWith('Incomplete founder') ? 'incomplete_page'
      : message.startsWith('Repeated') ? 'repeated_page'
      : message.startsWith('Invalid founder') ? 'invalid_identity'
      : message.includes('read budget') ? 'read_limit'
      : message === 'Founder source read failed' ? 'source_http_error'
      : error?.name === 'SyntaxError' ? 'invalid_json' : 'source_unavailable'
    if (!failedSource) { failedSource = source; failure = reason }
    console.error('Founder retention source failed', { source, reason, ...(Array.isArray(error?.identityTypes) ? { identityTypes: error.identityTypes } : {}) })
    throw error
  })
  try {
    const [profiles, progressRows, guardians, authUsers] = await Promise.all([
      read('child_profiles', readRows(supabaseUrl, serviceKey, 'child_profiles', 'id,user_id,age_group,created_at,school_id', budget)),
      read('child_progress', readRows(supabaseUrl, serviceKey, 'child_progress', 'user_id,profile_id,progress,updated_at', budget)),
      read('guardian_profiles', readRows(supabaseUrl, serviceKey, 'guardian_profiles', 'user_id,email,school_id,registered_at', budget)),
      read('auth_accounts', readAuthUsers(supabaseUrl, serviceKey, budget)),
    ])
    const report = buildFounderRetentionReport(
      { profiles, progressRows, guardians, authUsers },
      { now: new Date(), timezone, rangeDays, signupSince },
    )
    return json(report)
  } catch {
    budget.remaining = 0
    return json({ error: 'Could not load a complete retention snapshot. No partial totals are shown. Please retry.', diagnostic: failedSource ? `${failedSource}:${failure}` : 'report_calculation' }, 502)
  }
}
