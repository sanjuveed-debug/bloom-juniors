import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
const source = readFileSync(new URL('../src/hooks/useProfiles.js', import.meta.url), 'utf8')
const hook = parse(source, { sourceType: 'module' }).program.body.find(node => node.declaration?.id?.name === 'useProfiles').declaration
const tick = () => new Promise(resolve => setImmediate(resolve))
function harness() {
  const effects = [], states = [], requests = [], timers = [], writes = [], errors = []
  let auth
  const context = {
    isSupabaseConfigured: true, useRef: current => ({ current }), useCallback: fn => fn,
    useState: init => { const i = states.length; states.push(init()); return [states[i], update => { states[i] = typeof update === 'function' ? update(states[i]) : update }] },
    useEffect: fn => effects.push(fn), loadProfiles: () => [], loadActiveId: () => null,
    saveProfiles: value => writes.push(value), saveActiveId: () => {}, clearStoredProfiles: () => {},
    loadCloudProfiles: () => new Promise((resolve, reject) => requests.push({ resolve, reject })),
    saveCloudProfile: async () => {}, reportSyncError: () => errors.push('sync'),
    setTimeout: fn => { timers.push(fn); return timers.length }, clearTimeout: () => {},
    supabase: { auth: { onAuthStateChange: fn => { auth = fn; return { data: { subscription: { unsubscribe() {} } } } } } },
  }
  const api = vm.runInNewContext(`(${source.slice(hook.start, hook.end)})`, context)()
  const cleanups = effects.map(fn => fn()).filter(Boolean)
  return { api, states, requests, timers, writes, errors, auth: (...args) => auth(...args), cleanup: () => cleanups.forEach(fn => fn()) }
}
test('registration reset cannot be undone by an older profile read', async () => {
  const h = harness()
  h.api.resetProfiles()
  h.requests[0].resolve([{ id: 'old-account-child' }])
  await tick()
  assert.equal(h.states[0].length, 0)
  assert.equal(h.writes.length, 0)
  h.cleanup()
})
test('only the newest signed-in account can apply a profile response', async () => {
  const h = harness()
  h.auth('SIGNED_IN', { user: { id: 'old' } }); h.timers.shift()()
  h.auth('SIGNED_OUT', null)
  h.auth('SIGNED_IN', { user: { id: 'new' } }); h.timers.shift()()
  h.requests[2].resolve([{ id: 'new-account-child' }])
  await tick()
  h.requests[0].resolve([{ id: 'mount-account-child' }])
  h.requests[1].resolve([{ id: 'old-account-child' }])
  await tick()
  assert.equal(h.states[0][0].id, 'new-account-child')
  assert.equal(h.writes.length, 1)
  h.cleanup()
})
test('late failures after sign-out cannot retry or show errors in another account', async () => {
  const h = harness()
  h.auth('SIGNED_IN', { user: { id: 'old' } }); h.timers.shift()()
  h.auth('SIGNED_OUT', null)
  h.requests[0].reject(new Error('old mount'))
  h.requests[1].reject(new Error('old sign-in'))
  await tick()
  assert.equal(h.errors.length, 0)
  assert.equal(h.timers.length, 0)
  h.cleanup()
})
