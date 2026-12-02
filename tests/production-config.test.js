import test from 'node:test'
import assert from 'node:assert/strict'
import { requireProductionConfig } from '../scripts/production-config.mjs'

const token = role => `header.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.signature`
const env = { VITE_SUPABASE_URL: 'https://example.supabase.co', VITE_SUPABASE_ANON_KEY: token('anon') }
test('production requires both cloud settings rather than publishing an offline account app', () => {
  assert.throws(() => requireProductionConfig({}), /requires VITE_SUPABASE/)
  assert.throws(() => requireProductionConfig({ ...env, VITE_SUPABASE_ANON_KEY: '' }), /requires/)
  assert.doesNotThrow(() => requireProductionConfig(env))
  assert.doesNotThrow(() => requireProductionConfig({ ...env, VITE_SUPABASE_ANON_KEY: 'sb_publishable_synthetic' }))
})
test('production rejects private keys and insecure database URLs', () => {
  for (const key of [token('service_role'), 'sb_secret_synthetic', 'malformed']) {
    assert.throws(() => requireProductionConfig({ ...env, VITE_SUPABASE_ANON_KEY: key }), /public anon or publishable/)
  }
  assert.throws(() => requireProductionConfig({ ...env, VITE_SUPABASE_URL: 'http://example.supabase.co' }), /HTTPS/)
})
