import test from 'node:test'
import assert from 'node:assert/strict'
import { applyStoryAdventure as act, normalizeStoryAdventure, mergeStoryAdventure, storyShadowGeometry, STORY_BEATS } from '../src/utils/storyAdventure.js'
import { parentLearningSnapshot } from '../src/utils/parentLearningSnapshot.js'

function finish(mode = 'play') {
  let progress = act({}, { type: 'START', mode }, 1)
  for (let beat = 0; beat < STORY_BEATS.length; beat++) {
    if (mode === 'play' && beat === 2) progress = act(progress, { type: 'PREDICT', prediction: 'Smaller' }, beat + 2)
    if ([3, 5].includes(beat)) progress = act(progress, { type: 'MOVE', position: beat === 3 ? 100 : 0 }, beat + 2)
    if (beat === 6) progress = act(progress, { type: 'OFF' }, beat + 2)
    progress = act(progress, { type: 'NEXT', beat }, beat + 3)
  }
  return progress
}

test('malformed saved state is bounded and unrelated progress is preserved', () => {
  assert.equal(normalizeStoryAdventure(null).beat, 0)
  const saved = normalizeStoryAdventure({ beat: 500, position: Infinity, updatedAt: -3, report: { id: 'another-story', at: 1 } })
  assert.equal(saved.beat, 7)
  assert.equal(saved.position, STORY_BEATS[7].position)
  assert.equal(saved.updatedAt, 0)
  assert.equal(saved.report, null)
  const p = { stars: 12, story: { booksRead: 4 } }
  const changed = act(p, { type: 'START' }, 1)
  assert.equal(changed.stars, 12)
  assert.deepEqual(changed.story, p.story)
})

test('play mode requires a prediction and the actual torch action before advancing', () => {
  let p = { storyAdventure: { beat: 2, mode: 'play' } }
  assert.equal(act(p, { type: 'NEXT' }), p)
  assert.equal(act(p, { type: 'PREDICT', prediction: 'anything' }), p)
  p = act(p, { type: 'PREDICT', prediction: 'Smaller' })
  p = act(p, { type: 'NEXT' })
  assert.equal(p.storyAdventure.beat, 3)
  assert.equal(act(p, { type: 'NEXT' }), p)
  p = act(p, { type: 'MOVE', position: 30 })
  assert.equal(act(p, { type: 'NEXT' }), p)
  p = act(p, { type: 'MOVE', position: 100 })
  p = act(p, { type: 'NEXT' })
  assert.equal(p.storyAdventure.beat, 4)
})

test('stale callbacks cannot skip a scene and irrelevant actions do nothing', () => {
  const p = { storyAdventure: { beat: 3, mode: 'play' } }
  assert.equal(act(p, { type: 'NEXT', beat: 2 }), p)
  assert.equal(act(p, { type: 'OFF' }), p)
  assert.equal(act(p, { type: 'MOVE', position: NaN }), p)
})

test('watching can complete without inventing a child prediction or awarding stars', () => {
  const p = finish('watch')
  assert.equal(p.storyAdventure.complete, true)
  assert.equal(p.storyAdventure.report.mode, 'watch')
  assert.equal(p.storyAdventure.report.prediction, null)
  assert.equal(p.stars, undefined)
  assert.equal(p.story, undefined)
  assert.equal(p.sessions, undefined)
  assert.equal(act(p, { type: 'NEXT' }), p)
})

test('replays preserve the first completion and do not replace its mode or prediction', () => {
  const first = finish()
  const replay = act(first, { type: 'REPLAY' }, 50)
  assert.equal(replay.storyAdventure.beat, 0)
  assert.equal(replay.storyAdventure.complete, false)
  assert.deepEqual(replay.storyAdventure.report, first.storyAdventure.report)
  assert.equal(first.storyAdventure.report.prediction, 'Smaller')
})

test('cloud merge preserves completion evidence while resuming the latest device', () => {
  const first = finish()
  const replay = act(first, { type: 'REPLAY' }, 50)
  const cloud = { beat: 4, updatedAt: 60 }
  const merged = mergeStoryAdventure(replay.storyAdventure, cloud)
  assert.equal(merged.beat, 4)
  assert.deepEqual(merged.report, first.storyAdventure.report)
  assert.deepEqual(mergeStoryAdventure(cloud, replay.storyAdventure), merged)
})

test('the illustrated shadow obeys the point-light distance ratio', () => {
  const far = storyShadowGeometry(0), near = storyShadowGeometry(100)
  assert.ok(near.scale > far.scale)
  assert.equal(far.scale, (780 - far.lightX) / (480 - far.lightX))
  assert.equal(near.scale, (780 - near.lightX) / (480 - near.lightX))
  assert.deepEqual(storyShadowGeometry(-30), far)
  assert.deepEqual(storyShadowGeometry(999), near)
})

test('parent recap distinguishes listening from play and survives a replay', () => {
  const watched = parentLearningSnapshot(finish('watch'))
  assert.match(watched.help, /Watch & listen/)
  assert.match(watched.help, /No child prediction/)
  assert.match(watched.completed, /8-scene/)
  const played = finish()
  assert.match(parentLearningSnapshot(played).help, /predicted.*smaller/)
  assert.match(parentLearningSnapshot(act(played, { type: 'REPLAY' }, 50)).completed, /8-scene/)
  assert.equal(parentLearningSnapshot(played, 'junior').active, false)
})
