import test from 'node:test'
import assert from 'node:assert/strict'
import { applyStoryAdventure as act, STORY_ADVENTURE_ID } from '../src/utils/storyAdventure.js'
import { buildFounderRetentionReport } from '../src/utils/founderRetention.js'
import { mergeProgress } from '../src/services/cloudStore.js'
import { importGuestDiscoveries } from '../src/utils/guestDiscoveries.js'

const at = day => Date.UTC(2026, 10, day, 12)
function finish(progress, time) {
  let p = act(progress, { type: 'START', mode: 'watch' }, time)
  for (let beat = 0; beat < 8; beat++) p = act(p, { type: 'NEXT', beat }, time + beat + 1)
  return p
}
const report = (progress, timezone = 'UTC') => buildFounderRetentionReport({
  profiles: [{ id: 'a', user_id: 'u', age_group: 'early', created_at: new Date(at(1)).toISOString() }],
  progressRows: [{ profile_id: 'a', user_id: 'u', progress }],
}, { now: new Date(at(30)), rangeDays: 7, timezone })

test('story replays record actual starts/endings without replacing the first report or inventing sessions/rewards', () => {
  const first = finish({ totalStars: 9, story: { booksRead: 3 } }, at(25))
  const again = finish(act(first, { type: 'REPLAY' }, at(26)), at(26) + 1)
  assert.equal(again.retentionTelemetry.events.filter(event => event.type === 'shadow_story_started').length, 2)
  assert.equal(again.retentionTelemetry.events.filter(event => event.type === 'shadow_story_completed').length, 2)
  assert.deepEqual(again.storyAdventure.report, first.storyAdventure.report)
  assert.equal(again.totalStars, 9)
  assert.equal(again.story.booksRead, 3)
  assert.equal(again.sessions, undefined)
  assert.equal(act(again, { type: 'NEXT', beat: 7 }), again)
  const measured = report(again)
  assert.equal(measured.storyAdventure.returningProfiles, 1)
  assert.equal(measured.storyAdventure.repeatCompletedProfiles, 1)
  assert.equal(measured.storyAdventure.completedProfiles, 1)
  assert.equal(measured.summary.firstMission, 0)
  const merged = mergeProgress(first, again)
  assert.equal(merged.retentionTelemetry.events.length, 4)
})

test('resumes on one day deduplicate in the report, while incomplete/invalid actions cannot record endings', () => {
  let p = act({}, { type: 'START', mode: 'play' }, at(25))
  p = act(p, { type: 'START', mode: 'watch' }, at(25) + 1000)
  p = act(p, { type: 'NEXT', beat: 7 }, at(25) + 2000)
  assert.equal(p.retentionTelemetry.events.length, 2)
  assert.equal(report(p).storyAdventure.observedStartedProfiles, 1)
  assert.equal(report(p).storyAdventure.returningProfiles, 0)
  assert.equal(report(p).storyAdventure.observedCompletedProfiles, 0)
})

test('imports and legacy endings do not fabricate repeat-use observations', () => {
  const legacy = { storyAdventure: finish({}, at(25)).storyAdventure }
  assert.equal(report(legacy).storyAdventure.completedProfiles, 1)
  assert.equal(report(legacy).storyAdventure.observedCompletedProfiles, 0)
  const imported = importGuestDiscoveries({}, [{ id: 'story', state: legacy.storyAdventure }], at(26))
  assert.equal(report(imported).storyAdventure.completedProfiles, 1)
  assert.equal(imported.retentionTelemetry, undefined)
  assert.equal(report(imported).storyAdventure.observedStartedProfiles, 0)
})

test('observed days use report timezone, selected range and episode identity', () => {
  const event = (type, time, module = STORY_ADVENTURE_ID) => ({ id: `${type}:${time}:${module}`, type, at: time, date: '2026-11-25', module })
  const p = { retentionTelemetry: { events: [
    event('shadow_story_started', Date.parse('2026-11-25T23:30:00Z')),
    event('shadow_story_started', Date.parse('2026-11-26T00:30:00Z')),
    event('shadow_story_completed', at(1)),
    event('shadow_story_completed', at(26), 'another-story'),
  ] } }
  assert.equal(report(p).storyAdventure.returningProfiles, 1)
  assert.equal(report(p, 'Asia/Dubai').storyAdventure.returningProfiles, 0)
  assert.equal(report(p).storyAdventure.observedCompletedProfiles, 0)
})
