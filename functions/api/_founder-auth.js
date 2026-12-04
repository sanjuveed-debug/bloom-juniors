export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

export async function authenticateFounder(request, env) {
  const supabaseUrl = String(env.SUPABASE_URL || '').replace(/\/$/, '')
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY || '')
  if (!supabaseUrl || !serviceKey) return { error: json({ error: 'Founder tools are not configured' }, 503) }

  const authorization = request.headers.get('Authorization') || ''
  if (!authorization.startsWith('Bearer ')) return { error: json({ error: 'Authentication required' }, 401) }
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { Authorization: authorization, apikey: serviceKey },
  })
  if (!response.ok) return { error: json({ error: 'Authentication required' }, 401) }
  const user = await response.json().catch(() => null)
  if (!user?.id || !user?.email) return { error: json({ error: 'Authentication required' }, 401) }

  const configured = String(env.FOUNDER_EMAILS || 'sanjuveed@gmail.com,sanju.veed@gmail.com')
    .toLowerCase()
    .split(',')
    .map(email => email.trim())
    .filter(Boolean)
  if (!configured.includes(String(user.email).toLowerCase())) {
    return { error: json({ error: 'Founder access required' }, 403) }
  }
  return { user, supabaseUrl, serviceKey }
}

// shortcut: snapshots have 20 source reads; move aggregation server-side before larger cohorts need more.
export const FOUNDER_READ_LIMIT = 20

async function sourcePage(url, serviceKey, budget, headers = {}) {
  if (budget.remaining <= 0) throw new Error('Complete founder snapshot exceeds the read budget')
  budget.remaining -= 1
  const response = await fetch(url, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, ...headers },
    signal: AbortSignal.timeout(8000), redirect: 'manual',
  })
  if (!response.ok) throw new Error('Founder source read failed')
  return response
}

const quote = value => `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
const TABLE_KEYS = { child_profiles: ['id'], child_progress: ['user_id', 'profile_id'], guardian_profiles: ['user_id'] }

export async function readRows(url, serviceKey, table, select, budget) {
  const keys = TABLE_KEYS[table]
  if (!keys) throw new Error('Unsupported founder source')
  const rows = [], seen = new Set()
  let last, remaining
  for (;;) {
    const query = new URLSearchParams({ select, limit: '1000', order: keys.map(key => `${key}.asc`).join(',') })
    if (last) {
      if (keys.length === 1) query.set('or', `(${keys[0]}.gt.${quote(last[keys[0]])})`)
      else query.set('or', `(${keys[0]}.gt.${quote(last[keys[0]])},and(${keys[0]}.eq.${quote(last[keys[0]])},${keys[1]}.gt.${quote(last[keys[1]])}))`)
    }
    const response = await sourcePage(`${url}/rest/v1/${table}?${query}`, serviceKey, budget, { Prefer: 'count=exact' })
    const page = await response.json()
    const range = response.headers.get('Content-Range')?.match(/^(?:(\d+)-(\d+)|\*)\/(\d+)$/)
    const total = range ? Number(range[3]) : NaN
    if (!Array.isArray(page) || !Number.isSafeInteger(total) || total < page.length
      || (remaining !== undefined && total !== remaining)
      || (page.length ? Number(range?.[1]) !== 0 || Number(range?.[2]) !== page.length - 1 : total !== 0 || range?.[1] !== undefined)) throw new Error('Incomplete founder source page')
    for (const row of page) {
      if (!row || keys.some(key => typeof row[key] !== 'string' || !row[key])) throw Object.assign(new Error('Invalid founder source identity'), { identityTypes: keys.map(key => `${key}:${typeof row?.[key]}`) })
      const id = JSON.stringify(keys.map(key => row[key]))
      if (seen.has(id)) throw new Error('Repeated founder source page')
      seen.add(id)
      rows.push(row)
    }
    remaining = total - page.length
    if (!remaining) return rows
    last = page.at(-1)
  }
}

export async function readAuthUsers(url, serviceKey, budget) {
  const users = [], seen = new Set()
  let total
  for (let page = 1; ; page++) {
    const response = await sourcePage(`${url}/auth/v1/admin/users?page=${page}&per_page=1000`, serviceKey, budget)
    const body = await response.json()
    const count = response.headers.get('x-total-count')
    const expected = count != null && /^\d+$/.test(count) ? Number(count) : NaN
    if (!Array.isArray(body?.users) || !Number.isSafeInteger(expected) || (total !== undefined && total !== expected)
      || users.length + body.users.length > expected || (!body.users.length && users.length < expected)) throw new Error('Incomplete founder account page')
    total = expected
    for (const user of body.users) {
      if (!user || typeof user.id !== 'string' || !user.id) throw Object.assign(new Error('Invalid founder account identity'), { identityTypes: [`id:${typeof user?.id}`] })
      if (seen.has(user.id)) throw new Error('Repeated founder account page')
      seen.add(user.id)
      users.push({ id: user.id, created_at: user.created_at, email: user.email, email_confirmed_at: user.email_confirmed_at,
        user_metadata: user.user_metadata && typeof user.user_metadata === 'object' ? user.user_metadata : {} })
    }
    if (users.length === total) return users
  }
}
