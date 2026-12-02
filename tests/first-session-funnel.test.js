import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'
import { recordActivationTelemetry, mergeRetentionTelemetry } from '../src/utils/retentionTelemetry.js'
import { hasCompletedFirstMission } from '../src/utils/returnReminder.js'
import { normalizeStoryAdventure, STORY_ADVENTURE_ID } from '../src/utils/storyAdventure.js'
import { buildFounderRetentionReport } from '../src/utils/founderRetention.js'

const source = readFileSync(new URL('../src/hooks/useFirstSessionFunnel.js', import.meta.url), 'utf8')
let callback
function visit(node) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'VariableDeclarator' && node.id?.name === 'record') callback = source.slice(node.init.arguments[0].start, node.init.arguments[0].end)
  Object.values(node).forEach(value => Array.isArray(value) ? value.forEach(visit) : visit(value))
}
visit(parse(source, { sourceType: 'module' }))
function fixture(overrides = {}) {
  const events = [], writes = []
  const context = vm.createContext({
    ready: true, classroomMode: false, ageGroup: 'early', progress: { sessions: [] },
    sent: { current: { types: new Set() } }, hasCompletedFirstMission, recordActivationTelemetry, normalizeStoryAdventure,
    formatLocalDate: () => '2026-12-03',
    trackEvent: (...args) => events.push(args),
    update: fn => writes.push(fn), ...overrides,
  })
  return { context, events, writes, record: vm.runInContext(`(${callback})`, context) }
}
test('first-session steps write and emit once even before a progress render', () => {
  const f = fixture()
  f.record('activation_dashboard_view'); f.record('activation_dashboard_view')
  f.record('activation_primary_tap', 'tricky'); f.record('activation_primary_tap', 'phonics')
  f.record('activation_activity_started', 'tricky'); f.record('activation_activity_started', 'tricky')
  assert.equal(f.events.length, 3)
  let saved = { sessions: [], other: 'preserved' }
  f.writes.forEach(write => { saved = write(saved) })
  assert.equal(saved.other, 'preserved')
  assert.equal(saved.retentionTelemetry.events.length, 3)
  assert.equal(saved.retentionTelemetry.events[1].module, 'tricky')
})
test('unready progress, classroom and historic sessions do not invent a first-session step', () => {
  for (const state of [{ ready: false }, { classroomMode: true }, { progress: { sessions: [{ module: 'math' }] } }, { progress: { storyAdventure: { report: { id: STORY_ADVENTURE_ID, at: 100, mode: 'watch' } } } }]) {
    const f = fixture(state)
    f.record('activation_dashboard_view'); f.record('activation_activity_started', 'math')
    assert.equal(f.events.length, 0)
    assert.equal(f.writes.length, 0)
  }
})
test('persisted first-session steps are not emitted again after reload', () => {
  const f = fixture({ progress: { retentionTelemetry: { events: [{ type: 'activation_dashboard_view' }] } } })
  f.record('activation_dashboard_view')
  assert.equal(f.events.length, 0)
})
test('activation recording and cross-device merge keep the earliest observation', () => {
  const first = recordActivationTelemetry({}, { type: 'activation_primary_tap', module: 'math', date: '2026-12-02', at: 100 })
  const later = recordActivationTelemetry({}, { type: 'activation_primary_tap', module: 'tricky', date: '2026-12-03', at: 200 })
  assert.deepEqual(recordActivationTelemetry(first, { type: 'activation_primary_tap', module: 'tricky', date: '2026-12-03', at: 200 }), first)
  assert.deepEqual(mergeRetentionTelemetry(first, later), first)
  assert.deepEqual(mergeRetentionTelemetry(later, first), first)
})

test('founder first-session report distinguishes observed and inferred steps, including a saved story ending', () => {
  const at = Date.parse('2026-12-03T10:00:00Z')
  let telemetry = {}
  for (const type of ['activation_dashboard_view', 'activation_primary_tap', 'activation_activity_started']) telemetry = recordActivationTelemetry(telemetry, { type, module: 'story', date: '2026-12-03', at })
  const report = buildFounderRetentionReport({
    profiles: ['story', 'history', 'observed', 'new'].map(id => ({ id, user_id: `u-${id}`, age_group: 'early', created_at: '2026-12-03T08:00:00Z' })),
    progressRows: [
      { profile_id: 'story', user_id: 'u-story', progress: { storyAdventure: { report: { id: STORY_ADVENTURE_ID, at, mode: 'watch' } } } },
      { profile_id: 'history', user_id: 'u-history', progress: { sessions: [{ module: 'math', date: at, total: 4, correct: 3 }] } },
      { profile_id: 'observed', user_id: 'u-observed', progress: { retentionTelemetry: telemetry } },
    ],
  }, { now: new Date('2026-12-03T12:00:00Z'), timezone: 'UTC', rangeDays: 7 })
  assert.deepEqual(report.firstSession.funnel.map(step => step.count), [4, 3, 3, 3, 2])
  for (const step of report.firstSession.funnel.slice(1, 4)) {
    assert.equal(step.observedCount, 1)
    assert.equal(step.inferredCount, 2)
  }
})
