import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import { hydrateProgressData } from '../src/hooks/useProgress.js'
import { mergeProgress } from '../src/services/cloudStore.js'

const source = readFileSync(new URL('../src/hooks/useProgress.js', import.meta.url), 'utf8')
const hook = parse(source, { sourceType: 'module' }).program.body.find(node => node.declaration?.id?.name === 'useProgress').declaration
const tick = () => new Promise(resolve => setImmediate(resolve))
function harness(initial = null) {
  let resolve, reject, state, saved, outbox
  const cloud = new Promise((a, b) => { resolve = a; reject = b })
  const effects = [], timers = new Map(), scheduled = [], errors = []
  const context = {
    isSupabaseConfigured: true,
    useRef: current => ({ current }),
    useState: init => { state = init(); return [state, update => { state = typeof update === 'function' ? update(state) : update }] },
    useCallback: fn => fn, useEffect: fn => effects.push(fn),
    loadStoredForProfile: () => initial, hydrateProgressData, mergeProgress,
    loadOutbox: () => outbox, saveOutbox: (_, value) => { outbox = value }, clearOutbox: () => {},
    loadCloudProgress: () => cloud, saveCloudProgress: async () => {},
    saveForProfile: (_, value) => { saved = value },
    reportSyncError: message => errors.push(message), reportSyncSuccess: () => {},
    createProgressSyncQueue: () => ({ schedule: value => scheduled.push(value), flush: async () => {}, dispose: async () => {} }),
    setTimeout: (fn, ms) => { timers.set(ms, fn); return ms }, clearTimeout: id => timers.delete(id),
    window: { addEventListener() {}, removeEventListener() {} },
  }
  const api = vm.runInNewContext(`(${source.slice(hook.start, hook.end)})`, context)('synthetic-profile')
  const cleanups = effects.map(fn => fn()).filter(Boolean)
  return { api, resolve, reject, timers, scheduled, errors, cleanup: () => cleanups.forEach(fn => fn()),
    get state() { return state }, get saved() { return saved }, get outbox() { return outbox } }
}

test('actions show and persist immediately, then replay once on the cloud state', async () => {
  const h = harness(hydrateProgressData({ stars: 5, totalStars: 5, updatedAt: 100 }))
  h.api.update(p => ({ ...p, stars: p.stars + 2 }))
  assert.equal(h.state.stars, 7)
  assert.equal(h.saved.stars, 7)
  assert.equal(h.outbox.stars, 7)
  assert.equal(h.scheduled.length, 0, 'no upload before the read finishes')
  h.resolve({ stars: 50, totalStars: 50, updatedAt: 200 })
  await tick()
  assert.equal(h.state.stars, 52, 'cloud work preserved and local action applied once')
  assert.equal(h.scheduled.at(-1).stars, 52)
  assert.equal(h.timers.size, 0)
  h.api.update(p => ({ ...p, stars: p.stars + 3 }))
  assert.equal(h.state.stars, 55)
  assert.equal(h.scheduled.at(-1).stars, 55)
  h.cleanup()
})

test('a stalled read releases sync after eight seconds and ignores a late response', async () => {
  const h = harness()
  h.api.update(p => ({ ...p, stars: 2 }))
  h.timers.get(8000)()
  await tick()
  assert.equal(h.state.stars, 2)
  assert.equal(h.scheduled.at(-1).stars, 2)
  assert.equal(h.errors.length, 1)
  h.resolve({ stars: 999 })
  await tick()
  assert.equal(h.state.stars, 2, 'late read cannot reset active play')
  h.cleanup()
})

test('leaving during restore keeps local actions and prevents late profile writes', async () => {
  const h = harness()
  h.api.update(p => ({ ...p, stars: 3 }))
  h.cleanup()
  assert.equal(h.timers.size, 0)
  h.resolve({ stars: 999 })
  await tick()
  assert.equal(h.saved.stars, 3)
  assert.equal(h.outbox.stars, 3)
  assert.equal(h.scheduled.length, 0)
})

test('a closed profile cannot display a late cloud error in the next profile', async () => {
  const h = harness()
  h.cleanup()
  h.reject(new Error('old request failed'))
  await tick()
  assert.equal(h.errors.length, 0)
})
