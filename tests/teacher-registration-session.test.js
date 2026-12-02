import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import { normalizeGuardianData } from '../src/utils/guardian.js'
const source = readFileSync(new URL('../src/hooks/useGuardian.js', import.meta.url), 'utf8')
const hook = parse(source, { sourceType: 'module' }).program.body.find(node => node.declaration?.id?.name === 'useGuardian').declaration
const declaration = hook.body.body.find(node => node.declarations?.[0]?.id?.name === 'registerTeacher')
const callback = declaration.declarations[0].init.arguments[0]
function harness(session = { user: { id: 'teacher-owner' }, access_token: 'synthetic', expires_at: 999 }) {
  const calls = { cloudWrites: 0 }
  const register = vm.runInNewContext(`(${source.slice(callback.start, callback.end)})`, {
    isSupabaseConfigured: true, normalizeGuardianData, buildFirstTouchAttribution: () => ({}), getStoredUtm: () => ({}),
    setTimeout: fn => fn(), setAuthError: message => { calls.error = message },
    supabase: { auth: { signUp: async () => ({ data: {}, error: null }), getSession: async () => ({ data: { session } }) } },
    saveCloudGuardian: async () => { calls.cloudWrites++ }, ensureCloudClass: async () => ({ id: 'class', name: 'Synthetic class', classCode: 'REVIEW' }),
    saveGuardian: value => { calls.saved = value }, setGuardian: value => { calls.guardian = value },
    setSession: value => { calls.session = value }, localStorage: { setItem: (_, value) => { calls.storedSession = JSON.parse(value) } }, trackEvent: () => {},
  })
  return { calls, register }
}
const input = { guardianName: 'Synthetic teacher', email: 'teacher@example.test', pin: '1234', schoolId: 'school', className: 'Review class' }
test('completed teacher setup binds its owner and explicitly restores its session', async () => {
  const h = harness()
  await h.register(input)
  assert.equal(h.calls.saved.ownerId, 'teacher-owner')
  assert.equal(h.calls.guardian.ownerId, 'teacher-owner')
  assert.equal(h.calls.session.expiresAt, 999000)
  assert.equal(h.calls.storedSession.expiresAt, 999000)
})
test('teacher setup cannot persist account details without an authenticated owner', async () => {
  const h = harness(null)
  await assert.rejects(h.register(input), /active login session/)
  assert.equal(h.calls.cloudWrites, 0)
  assert.equal(h.calls.session, undefined)
})
