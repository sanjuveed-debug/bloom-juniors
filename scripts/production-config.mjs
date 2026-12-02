export function requireProductionConfig(env) {
  if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) {
    throw new Error('Production build requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Use --mode test for an offline review build.')
  }
  const url = new URL(env.VITE_SUPABASE_URL)
  if (url.protocol !== 'https:') throw new Error('Production Supabase URL must use HTTPS')
  const key = env.VITE_SUPABASE_ANON_KEY
  if (key.startsWith('sb_publishable_')) return
  let role
  try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role } catch {}
  if (role !== 'anon') throw new Error('Frontend Supabase key must be a public anon or publishable key')
}
