import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SHADOW_ROUNDS, applyShadowDiscovery } from '../src/utils/shadowDiscovery.js'
import { applyFloatDiscovery } from '../src/utils/floatDiscovery.js'
import { applyStoryAdventure } from '../src/utils/storyAdventure.js'
import { applyCollectionAction } from '../src/utils/collectionAdventure.js'
import { hydrateProgressData } from '../src/hooks/useProgress.js'
import {
  GUEST_SAMPLES, clearGuestDiscoveries, importGuestDiscoveries,
  readGuestDiscoveries, skipGuestImport,
} from '../src/utils/guestDiscoveries.js'

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: key => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key),
    keys: () => [...data.keys()],
  }
}

test('a guest story imports its place and listening record without inventing a score', () => {
  let guest = applyStoryAdventure({}, { type: 'START', mode: 'watch' }, 10)
  for (let i = 0; i < 8; i++) guest = applyStoryAdventure(guest, { type: 'NEXT' }, 11 + i)
  const storage = memoryStorage({ bloom_guest_story_adventure_v1: JSON.stringify(guest.storyAdventure) })
  const found = readGuestDiscoveries(storage)
  assert.equal(found[0].id, 'story')
  assert.equal(found[0].complete, true)
  const imported = importGuestDiscoveries({ stars: 7, story: { booksRead: 2 } }, found, 30)
  assert.equal(imported.storyAdventure.report.mode, 'watch')
  assert.equal(imported.storyAdventure.report.prediction, null)
  assert.equal(imported.storyAdventure.beat, 7)
  assert.equal(imported.stars, 7)
  assert.equal(imported.story.booksRead, 2)
  assert.deepEqual(imported.sessions, [])
})

// Plays the free shadow sample to the end, exactly as the page does.
function finishedShadow(start = 1000) {
  let progress = { sessions: [] }, at = start
  for (const round of SHADOW_ROUNDS) {
    progress = applyShadowDiscovery(progress, { type: 'PREDICT', prediction: round.choices[0] }, at++)
    progress = applyShadowDiscovery(progress, round.id === 'off' ? { type: 'OFF' } : { type: 'MOVE', position: round.target }, at++)
    progress = applyShadowDiscovery(progress, { type: 'NEXT' }, at++)
  }
  return progress
}

function startedFloat(at = 5000) {
  return applyFloatDiscovery({ sessions: [] }, { type: 'PREDICT', floats: true }, at)
}

function finishedSnacks(start = 9000) {
  let progress = { sessions: [] }, at = start
  const give = count => { for (let i = 0; i < count; i++) progress = applyCollectionAction(progress, 'snacks', { type: 'ADD', index: i }, at++) }
  give(3)
  progress = applyCollectionAction(progress, 'snacks', { type: 'SUBMIT' }, at++)
  progress = applyCollectionAction(progress, 'snacks', { type: 'NEXT' }, at++)
  give(4)
  progress = applyCollectionAction(progress, 'snacks', { type: 'SUBMIT' }, at++)
  progress = applyCollectionAction(progress, 'snacks', { type: 'NEXT' }, at++)
  return progress
}

test('fixtures play the samples the way the pages store them', () => {
  assert.equal(finishedShadow().shadowDiscovery.phase, 'complete')
  assert.equal(startedFloat().floatDiscovery.phase, 'drop')
  assert.ok(finishedSnacks().collectionAdventures.snacks.state.report)
})

test('reads only the samples a child started, newest first', () => {
  const storage = memoryStorage({
    bloom_guest_shadow_v1: JSON.stringify(finishedShadow(1000)),
    bloom_guest_float_v1: JSON.stringify(startedFloat(5000)),
    bloom_guest_mix_v1: JSON.stringify({ mixingLab: null, sessions: [] }),
    bloom_guest_maths_v1: JSON.stringify({ started: true, complete: true }),
  })
  const found = readGuestDiscoveries(storage)
  assert.deepEqual(found.map(item => item.id), ['float-discovery', 'shadow-discovery'])
  assert.deepEqual(found.map(item => item.complete), [false, true])
})

test('nothing is offered when the samples were never opened or hold broken data', () => {
  assert.deepEqual(readGuestDiscoveries(memoryStorage()), [])
  assert.deepEqual(readGuestDiscoveries(memoryStorage({ bloom_guest_shadow_v1: '{not json', bloom_guest_snacks_v1: '"x"' })), [])
})

test('a finished free sample becomes the child\'s discovery, with its journal entry', () => {
  const storage = memoryStorage({
    bloom_guest_shadow_v1: JSON.stringify(finishedShadow(1000)),
    bloom_guest_snacks_v1: JSON.stringify(finishedSnacks(9000)),
  })
  const child = hydrateProgressData()
  const result = hydrateProgressData(importGuestDiscoveries(child, readGuestDiscoveries(storage), 20000))
  assert.equal(result.shadowDiscovery.phase, 'complete')
  assert.equal(result.shadowDiscovery.observations.length, 3)
  assert.ok(result.collectionAdventures.snacks.state.report)
  const first = id => result.sessions.filter(session => session.activityId === id)
  assert.equal(first('shadow-discovery-first').length, 1)
  assert.equal(first('shadow-discovery-first')[0].module, 'shadow-discovery')
  assert.equal(first('snacks-first').length, 1)
  assert.deepEqual(result.guestImport.ids.sort(), ['shadow-discovery', 'snacks'])
})

test('an unfinished sample is carried over so the child can continue it', () => {
  const found = readGuestDiscoveries(memoryStorage({ bloom_guest_float_v1: JSON.stringify(startedFloat(5000)) }))
  const result = importGuestDiscoveries(hydrateProgressData(), found, 6000)
  assert.equal(result.floatDiscovery.phase, 'drop')
  assert.equal(result.sessions.length, 0, 'no journal entry before the activity is finished')
})

test('the child\'s own finished work is never replaced by an unfinished sample', () => {
  const child = hydrateProgressData(finishedShadow(100))
  let guest = { sessions: [] }
  guest = applyShadowDiscovery(guest, { type: 'PREDICT', prediction: 'Bigger' }, 99999)
  const found = readGuestDiscoveries(memoryStorage({ bloom_guest_shadow_v1: JSON.stringify(guest) }))
  const result = importGuestDiscoveries(child, found, 100000)
  assert.equal(result.shadowDiscovery.phase, 'complete')
  assert.equal(result.sessions.filter(session => session.activityId === 'shadow-discovery-first').length, 1, 'no duplicate journal entry')
})

test('importing twice does not duplicate journal entries', () => {
  const found = readGuestDiscoveries(memoryStorage({ bloom_guest_shadow_v1: JSON.stringify(finishedShadow()) }))
  const once = importGuestDiscoveries(hydrateProgressData(), found, 20000)
  const twice = importGuestDiscoveries(once, found, 30000)
  assert.equal(twice.sessions.filter(session => session.activityId === 'shadow-discovery-first').length, 1)
})

test('other progress is left alone', () => {
  const child = hydrateProgressData({ stars: 12, phonics: { score: 5, level: 2, played: 4, correct: 9 }, sessions: [{ date: 1, module: 'phonics', stars: 3 }] })
  const found = readGuestDiscoveries(memoryStorage({ bloom_guest_shadow_v1: JSON.stringify(finishedShadow()) }))
  const result = importGuestDiscoveries(child, found, 20000)
  assert.equal(result.stars, 12)
  assert.deepEqual(result.phonics, child.phonics)
  assert.equal(result.sessions[0].module, 'phonics')
})

test('clearing removes sample records without removing unrelated practice', () => {
  const storage = memoryStorage(Object.fromEntries(GUEST_SAMPLES.map(sample => [sample.key, '{}'])))
  storage.setItem('bloom_guest_maths_v1', '{}')
  clearGuestDiscoveries(storage)
  assert.deepEqual(storage.keys(), ['bloom_guest_maths_v1'])
})

test('declining a sibling sample hides only that saved work for that child, not a later story', () => {
  const storage = memoryStorage({ bloom_guest_float_v1: JSON.stringify(startedFloat(100)) })
  const original = storage.getItem('bloom_guest_float_v1')
  skipGuestImport(storage, 'child-a')
  assert.deepEqual(readGuestDiscoveries(storage, 'child-a'), [])
  assert.deepEqual(readGuestDiscoveries(storage, 'child-b').map(item => item.id), ['float-discovery'])
  const story = applyStoryAdventure({}, { type: 'START', mode: 'watch' }, 200)
  storage.setItem('bloom_guest_story_adventure_v1', JSON.stringify(story.storyAdventure))
  assert.deepEqual(readGuestDiscoveries(storage, 'child-a').map(item => item.id), ['story'])
  skipGuestImport(storage, 'child-a')
  assert.deepEqual(readGuestDiscoveries(storage, 'child-a'), [], 'a later decline retains the earlier refusal too')
  assert.equal(storage.getItem('bloom_guest_float_v1'), original)
  assert.equal(readGuestDiscoveries(storage).length, 2, 'unscoped cleanup can still inspect both records')
})

test('only the offered snapshot is declined, including same-time changed work', () => {
  const storage = memoryStorage({ bloom_guest_float_v1: JSON.stringify(startedFloat(100)) })
  const offered = readGuestDiscoveries(storage, 'child-a')
  const changed = startedFloat(100)
  changed.floatDiscovery.prediction = !changed.floatDiscovery.prediction
  storage.setItem('bloom_guest_float_v1', JSON.stringify(changed))
  skipGuestImport(storage, 'child-a', offered)
  assert.equal(readGuestDiscoveries(storage, 'child-a').length, 1, 'an unchanged timestamp does not hide different work')
  skipGuestImport(storage, 'child-a')
  assert.equal(readGuestDiscoveries(storage, 'child-a').length, 0)
})

test('legacy blanket skips permit a fresh ownership review and are left untouched', () => {
  const legacy = JSON.stringify(['child-a'])
  const storage = memoryStorage({ bloom_guest_import_skip_v1: legacy, bloom_guest_float_v1: JSON.stringify(startedFloat(100)), bloom_guest_import_skip_v2: '{invalid' })
  assert.equal(readGuestDiscoveries(storage, 'child-a').length, 1)
  skipGuestImport(storage, 'child-a')
  assert.equal(readGuestDiscoveries(storage, 'child-a').length, 0)
  assert.equal(storage.getItem('bloom_guest_import_skip_v1'), legacy)
  assert.ok(storage.getItem('bloom_guest_float_v1'), 'reviewing never imports or removes the source')
})

test('clearing a newly accepted story leaves the declined sibling discovery and skip state intact', () => {
  const storage = memoryStorage({ bloom_guest_float_v1: JSON.stringify(startedFloat(100)) })
  skipGuestImport(storage, 'child-a')
  const story = applyStoryAdventure({}, { type: 'START', mode: 'play' }, 200)
  storage.setItem('bloom_guest_story_adventure_v1', JSON.stringify(story.storyAdventure))
  const found = readGuestDiscoveries(storage, 'child-a')
  const imported = importGuestDiscoveries({ sessions: [] }, found, 300)
  assert.equal(imported.storyAdventure.updatedAt, 200)
  assert.equal(imported.floatDiscovery, undefined)
  clearGuestDiscoveries(storage, found)
  assert.equal(storage.getItem('bloom_guest_story_adventure_v1'), null)
  assert.ok(storage.getItem('bloom_guest_float_v1'))
  assert.deepEqual(readGuestDiscoveries(storage, 'child-a'), [])
})

test('import cleanup removes only the copied snapshot, preserving new or changed samples', () => {
  const original = startedFloat(5000)
  const storage = memoryStorage({ bloom_guest_float_v1: JSON.stringify(original) })
  const found = readGuestDiscoveries(storage)
  storage.setItem('bloom_guest_shadow_v1', JSON.stringify(finishedShadow()))
  const changed = { ...original, floatDiscovery: { ...original.floatDiscovery, prediction: !original.floatDiscovery.prediction } }
  storage.setItem('bloom_guest_float_v1', JSON.stringify(changed))
  clearGuestDiscoveries(storage, found)
  assert.ok(storage.getItem('bloom_guest_float_v1'), 'even a changed state with the same timestamp is retained')
  assert.ok(storage.getItem('bloom_guest_shadow_v1'), 'a newly started sample was not part of the import')
  clearGuestDiscoveries(storage, readGuestDiscoveries(storage).filter(item => item.id === 'float-discovery'))
  assert.equal(storage.getItem('bloom_guest_float_v1'), null)
  assert.ok(storage.getItem('bloom_guest_shadow_v1'))
})

test('every guest sample key matches the key its page saves under', () => {
  const pages = { story: 'PlayStory', 'shadow-discovery': 'PlayShadow', 'float-discovery': 'PlayFloat', 'mixing-lab': 'PlayMix', snacks: 'PlayPicnic' }
  for (const sample of GUEST_SAMPLES) {
    const source = readFileSync(new URL(`../src/pages/${pages[sample.id]}.jsx`, import.meta.url), 'utf8')
    assert.ok(source.includes(`'${sample.key}'`), `${pages[sample.id]} saves under ${sample.key}`)
  }
})
