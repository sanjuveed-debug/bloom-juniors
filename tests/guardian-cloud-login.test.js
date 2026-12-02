import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'
import { guardianOwnsSession } from '../src/utils/guardian.js'

const source = readFileSync(new URL('../src/hooks/useGuardian.js', import.meta.url), 'utf8')
const ast = parse(source, { sourceType: 'module' })
const hook = ast.program.body.find(node => node.type === 'ExportNamedDeclaration' && node.declaration?.id?.name === 'useGuardian').declaration
const declaration = hook.body.body.find(node => node.type === 'VariableDeclaration' && node.declarations[0].id.name === 'login')
const callback = declaration.declarations[0].init.arguments[0]
const code = source.slice(callback.start, callback.end)

function harness({ profileFails = false, pinFails = false, quick = false, authError = null, identity = null } = {}) {
  const calls = { saves: 0, signouts: 0, sessions: 0 }
  const guardian = { email: 'parent@example.test', guardianName: 'Test parent' }
  const context = {
    loadGuardian: () => quick ? guardian : null,
    verifyGuardianLogin: () => false,
    isSupabaseConfigured: true,
    cloudIdentityRef: { current: identity }, guardianOwnsSession,
    setAuthError: message => { calls.error = message },
    loadCloudGuardian: async () => { if (profileFails) throw new Error('network'); return guardian },
    verifyCloudParentPin: async () => { if (pinFails) throw new Error('network'); return true },
    saveCloudGuardian: async () => { calls.saves++ },
    saveGuardian: value => { calls.saves++; calls.savedGuardian = value },
    setGuardian: () => {},
    setSession: () => { calls.sessions++ },
    createSession: () => ({}),
    supabase: { auth: {
      getSession: async () => ({ data: { session: { access_token: 'synthetic' } } }),
      signInWithPassword: async () => ({ data: { user: { id: 'owner', user_metadata: { guardian_name: 'Test parent' } }, session: { expires_at: 100 } }, error: authError }),
      signOut: async () => { calls.signouts++ },
    } },
  }
  return { calls, login: vm.runInNewContext(`(${code})`, context) }
}

test('profile service failure does not repair or overwrite an existing account', async () => {
  const { calls, login } = harness({ profileFails: true })
  assert.match(await login('parent@example.test', '1234', 'synthetic-password'), /details could not be loaded/)
  assert.equal(calls.saves, 0)
  assert.equal(calls.sessions, 0)
})

for (const quick of [false, true]) test(`PIN service failure offers retry without reporting wrong PIN (quick=${quick})`, async () => {
  const { calls, login } = harness({ pinFails: true, quick })
  assert.match(await login('parent@example.test', '1234', quick ? '' : 'synthetic-password'), /verification is unavailable/)
  assert.equal(calls.signouts, 0)
  assert.equal(calls.sessions, 0)
})

test('email confirmation and other auth errors reach the login screen', async () => {
  const { login } = harness({ authError: { message: 'Email not confirmed' } })
  assert.equal(await login('parent@example.test', '1234', 'synthetic-password'), 'Email not confirmed')
})

test('successful cloud login still verifies PIN and restores the guardian', async () => {
  const { calls, login } = harness()
  assert.equal(await login('parent@example.test', '1234', 'synthetic-password'), true)
  assert.equal(calls.saves, 1)
  assert.equal(calls.sessions, 1)
  assert.equal(calls.savedGuardian.ownerId, 'owner')
})

test('quick PIN unlock cannot reuse a different signed-in account', async () => {
  const { calls, login } = harness({ quick: true, identity: { id: 'new', email: 'new@example.test' } })
  assert.match(await login('parent@example.test', '1234', ''), /different account is signed in/)
  assert.equal(calls.sessions, 0)
  assert.equal(calls.saves, 0)
})
