import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import { randomUUID } from 'node:crypto'
const source = readFileSync(new URL('../src/hooks/useProfiles.js', import.meta.url), 'utf8')
const program = parse(source, { sourceType: 'module' }).program.body
const deletions = readFileSync(new URL('../src/utils/profileDeletions.js', import.meta.url), 'utf8').replace(/^export /gm, '')
const executable = deletions + '\n' + program.filter(node => node.type !== 'ImportDeclaration').map(node => {
  const body = node.type === 'ExportNamedDeclaration' ? node.declaration : node
  return source.slice(body.start, body.end)
}).join('\n')
const tick = () => new Promise(resolve => setImmediate(resolve))
function harness(entries = [], initialUser = 'mount', save = async () => {}, localOwnerId = null, remove = async () => {}) {
  const effects = [], states = [], requests = [], timers = [], writes = [], errors = []
  const storage = new Map(entries)
  let failDeletionStorage = false
  const releases = []
  let auth
  const context = {
    isSupabaseConfigured: true, useRef: current => ({ current }), useCallback: fn => fn,
    useState: init => { const i = states.length; states.push(init()); return [states[i], update => { states[i] = typeof update === 'function' ? update(states[i]) : update }] },
    useEffect: fn => effects.push(fn),
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => {
        if (failDeletionStorage && key.startsWith('eduapp_profile_deletions_v1:')) throw Error('Synthetic full storage')
        storage.set(key, value); if (key.startsWith('eduapp_profiles_v1')) writes.push(key)
      },
      removeItem: key => storage.delete(key),
    },
    loadCloudProfiles: () => new Promise((resolve, reject) => requests.push({ resolve, reject })),
    saveCloudProfile: save, deleteCloudProfile: remove, reportSyncError: () => errors.push('sync'), crypto: { randomUUID },
    window: { setTimeout: fn => releases.push(fn) },
    setTimeout: fn => { timers.push(fn); return timers.length }, clearTimeout: () => {},
    supabase: { auth: { onAuthStateChange: fn => { auth = fn; return { data: { subscription: { unsubscribe() {} } } } } } },
  }
  const api = vm.runInNewContext(`(() => { ${executable}; return useProfiles })()`, context)(localOwnerId)
  const cleanups = effects.map(fn => fn()).filter(Boolean)
  if (initialUser) { auth('INITIAL_SESSION', { user: { id: initialUser } }); timers.shift()() }
  return { api, states, requests, timers, releases, writes, errors, storage, failDeletionStorage: () => { failDeletionStorage = true }, auth: (...args) => auth(...args), cleanup: () => cleanups.forEach(fn => fn()) }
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

test('an empty new account cannot inherit the previous account or unowned device cache', async () => {
  const old = [{ id: 'old-child', name: 'Previous family', ageGroup: 'early' }]
  const legacy = JSON.stringify([{ id: 'unlinked-child', name: 'Retained older device data' }])
  const h = harness([
    ['eduapp_profiles_v1:old', JSON.stringify(old)], ['eduapp_active_profile:old', 'old-child'],
    ['eduapp_profiles_v1', legacy], ['eduapp_progress_old-child', '{"stars":5}'],
  ], 'old')
  assert.equal(h.states[0][0].id, 'old-child', 'only the authenticated account cache restores immediately')
  assert.equal(h.states[1], 'old-child')
  h.auth('SIGNED_OUT', null)
  assert.equal(h.states[0].length, 0)
  h.auth('SIGNED_IN', { user: { id: 'new' } }); h.timers.shift()()
  assert.equal(h.states[0].length, 0, 'previous family is hidden before the new cloud read')
  h.requests[1].resolve([])
  await tick()
  assert.equal(h.states[0].length, 0)
  assert.equal(h.states[1], null)
  assert.equal(h.storage.get('eduapp_profiles_v1:new'), '[]')
  assert.equal(h.storage.get('eduapp_profiles_v1:old'), JSON.stringify(old))
  assert.equal(h.storage.get('eduapp_profiles_v1'), legacy, 'unlinked metadata retained, never silently uploaded')
  assert.equal(h.storage.get('eduapp_progress_old-child'), '{"stars":5}')
  h.auth('SIGNED_OUT', null)
  h.auth('SIGNED_IN', { user: { id: 'old' } })
  assert.equal(h.states[0][0].id, 'old-child', 'returning owner keeps their offline cache')
  h.cleanup()
})

test('repeat sign-in for the same account does not reset an active child', () => {
  const h = harness([['eduapp_profiles_v1:owner', '[{"id":"a"},{"id":"b"}]']], 'owner')
  h.api.switchProfile('b')
  h.auth('SIGNED_IN', { user: { id: 'owner' } })
  assert.equal(h.states[1], 'b')
  h.cleanup()
})

test('an old creation cannot activate a child or unlock a newer account creation', async () => {
  const pending = []
  const h = harness([], 'old', (profile, owner) => new Promise(resolve => pending.push({ profile, owner, resolve })))
  const old = h.api.createProfileAndWait('Old synthetic child')
  const rejected = assert.rejects(old, /Account changed/)
  h.auth('SIGNED_OUT', null)
  h.auth('SIGNED_IN', { user: { id: 'new' } })
  const newer = h.api.createProfileAndWait('New synthetic child')
  assert.equal(pending.length, 2, 'old account reservation cannot block a new account')
  assert.deepEqual(pending.map(item => item.owner), ['old', 'new'])
  pending[0].resolve()
  await rejected
  h.releases.shift()()
  assert.equal(await h.api.createProfileAndWait('Duplicate tap'), null, 'old finally cannot release the new reservation')
  pending[1].resolve()
  assert.equal(await newer, pending[1].profile.id)
  h.cleanup()
})

test('a verified local parent unlock can restore only its bound offline cache', () => {
  const h = harness([
    ['eduapp_profiles_v1:owner', '[{"id":"own-child","name":"Own child"}]'],
    ['eduapp_profiles_v1:other', '[{"id":"other-child","name":"Other child"}]'],
  ], null, undefined, 'owner')
  assert.equal(h.states[0][0].id, 'own-child')
  assert.equal(h.requests.length, 0)
  h.auth('INITIAL_SESSION', { user: { id: 'other' } })
  assert.equal(h.states[0][0].id, 'other-child', 'real authenticated identity supersedes local cache scope')
  h.cleanup()
})

test('an empty authoritative cloud list never recreates a previously confirmed child', async () => {
  const saves = []
  const h = harness([
    ['eduapp_profiles_v1:owner', '[{"id":"removed","name":"Removed elsewhere"}]'],
    ['eduapp_progress_removed', '{"stars":9}'],
  ], 'owner', async profile => saves.push(profile))
  h.requests[0].resolve([])
  await tick()
  assert.equal(h.states[0].length, 0)
  assert.equal(saves.length, 0)
  assert.equal(h.storage.get('eduapp_progress_removed'), '{"stars":9}', 'no automatic deletion of local learning data')
  h.cleanup()
})

test('only an unconfirmed new profile survives a cloud snapshot and retries for its owner', async () => {
  let acknowledge
  const saves = []
  const h = harness([['eduapp_profiles_v1:owner', JSON.stringify([
    { id: 'pending', name: 'New unsaved child', pendingCloudSave: true },
    { id: 'removed', name: 'Previously confirmed child' },
  ])]], 'owner', (profile, owner) => { saves.push({ profile, owner }); return new Promise(resolve => { acknowledge = resolve }) })
  h.requests[0].resolve([{ id: 'server-child', name: 'Existing cloud child' }])
  await tick()
  assert.deepEqual(Array.from(h.states[0], item => item.id), ['server-child', 'pending'])
  assert.equal(saves.length, 1)
  assert.equal(saves[0].owner, 'owner')
  assert.equal(saves[0].profile.id, 'pending')
  assert.equal(JSON.parse(h.storage.get('eduapp_profiles_v1:owner'))[1].pendingCloudSave, true)
  acknowledge(); await tick()
  assert.equal(JSON.parse(h.storage.get('eduapp_profiles_v1:owner'))[1].pendingCloudSave, false)
  h.cleanup()
})

test('a failed retry retains the unconfirmed profile instead of pretending it saved', async () => {
  const h = harness([['eduapp_profiles_v1:owner', '[{"id":"pending","name":"New child","pendingCloudSave":true}]']], 'owner', async () => { throw Error('offline') })
  h.requests[0].resolve([])
  await tick()
  assert.equal(h.states[0][0].id, 'pending')
  assert.equal(JSON.parse(h.storage.get('eduapp_profiles_v1:owner'))[0].pendingCloudSave, true)
  assert.equal(h.errors.length, 1)
  h.cleanup()
})

test('deletion wins over a delayed create, never returns its ID and clears its local backup', async () => {
  let finish
  const removed = [], saves = []
  const h = harness([], 'owner', profile => { saves.push(profile); return new Promise(resolve => { finish = resolve }) }, null, async (id, owner) => removed.push({ id, owner }))
  const creating = h.api.createProfileAndWait('Synthetic child')
  const cancelled = assert.rejects(creating, /deleted/)
  const id = saves[0].id
  h.api.switchProfile(id)
  h.storage.set(`eduapp_progress_${id}`, '{"stars":3}')
  h.storage.set(`eduapp_sync_outbox_${id}`, '{"stars":4}')
  assert.equal(h.api.deleteProfile(id), true)
  assert.equal(removed.length, 0, 'cloud deletion waits for the write to finish')
  finish()
  await cancelled; await tick()
  assert.equal(saves.length, 1, 'cancelled creation never retries')
  assert.ok(removed.every(item => item.id === id && item.owner === 'owner'))
  assert.equal(h.states[0].length, 0)
  assert.equal(h.states[1], null)
  assert.equal(h.storage.has(`eduapp_progress_${id}`), false)
  assert.equal(h.storage.has(`eduapp_sync_outbox_${id}`), false)
  assert.equal(JSON.parse(h.storage.get('eduapp_profile_deletions_v1:owner'))[id], false)
  h.requests[0].resolve([{ id, name: 'Stale snapshot of deleted child' }]); await tick()
  assert.equal(h.states[0].length, 0, 'completed deletion still rejects an older cloud list')
  h.cleanup()
})

test('a failed create deleted during retry does not start another write', async () => {
  let fail
  const saves = []
  const h = harness([], 'owner', profile => { saves.push(profile); return new Promise((_, reject) => { fail = reject }) })
  const creating = h.api.createProfileAndWait('Synthetic child')
  const cancelled = assert.rejects(creating)
  h.api.deleteProfile(saves[0].id)
  fail(Error('Synthetic failed upload'))
  await cancelled; await tick()
  assert.equal(saves.length, 1)
  assert.equal(h.releases.length, 1, 'only the reservation release runs, no retry timer')
  h.cleanup()
})

test('offline deletion survives reload, retries only for its owner and hides stale cloud rows', async () => {
  const h = harness([['eduapp_profiles_v1:owner', '[{"id":"child","name":"Synthetic child"}]']], 'owner', undefined, null, async () => { throw Error('offline') })
  h.api.deleteProfile('child'); await tick()
  assert.equal(JSON.parse(h.storage.get('eduapp_profile_deletions_v1:owner')).child, true)
  const entries = Array.from(h.storage)
  const removed = []
  const other = harness(entries, 'other', undefined, null, async (...args) => removed.push(args))
  other.requests[0].resolve([]); await tick()
  assert.equal(removed.length, 0)
  const restored = harness(entries, 'owner', undefined, null, async (...args) => removed.push(args))
  restored.requests[0].resolve([{ id: 'child', name: 'Still in cloud' }]); await tick()
  assert.equal(restored.states[0].length, 0)
  assert.deepEqual(removed, [['child', 'owner']])
  assert.equal(JSON.parse(restored.storage.get('eduapp_profile_deletions_v1:owner')).child, false)
  h.cleanup(); other.cleanup(); restored.cleanup()
})

test('a deletion is retained when device storage cannot save its retry record', () => {
  const h = harness([['eduapp_profiles_v1:owner', '[{"id":"child"}]']], 'owner')
  h.storage.set('eduapp_progress_child', '{"stars":3}')
  h.failDeletionStorage()
  assert.equal(h.api.deleteProfile('child'), false)
  assert.equal(h.states[0][0].id, 'child')
  assert.equal(h.storage.get('eduapp_progress_child'), '{"stars":3}')
  h.cleanup()
})
