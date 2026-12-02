import test from 'node:test'
import assert from 'node:assert/strict'
import { MIX_ROUNDS, MIX_TOTAL, applyMixingLab as act, normalizeMixingLab, newMixingLab } from '../src/utils/mixingLab.js'
import { parentLearningSnapshot } from '../src/utils/parentLearningSnapshot.js'
import { resumeDiscovery } from '../src/utils/resumeDiscovery.js'
import { mergeProgress } from '../src/services/cloudStore.js'

function finish(at = 10) { let p = {}; for (const r of MIX_ROUNDS) { p = act(p, { type: 'PREDICT', prediction: r.choices[1] }, at++); p = act(p, { type: 'MIX' }, at++); p = act(p, { type: 'NEXT' }, at++) } return p }

test('every mix needs a prediction first, then one mix, then next', () => {
  const start = {}
  assert.equal(act(start, { type: 'MIX' }), start)
  assert.equal(act(start, { type: 'NEXT' }), start)
  assert.equal(act(start, { type: 'PREDICT', prediction: 'Explode' }), start)
  let p = act(start, { type: 'PREDICT', prediction: 'Nothing' }, 1)
  assert.equal(p.mixingLab.phase, 'mix'); assert.equal(p.mixingLab.observations.length, 0)
  assert.equal(act(p, { type: 'NEXT' }), p)
  p = act(p, { type: 'MIX' }, 2)
  assert.equal(p.mixingLab.phase, 'observe'); assert.deepEqual(p.mixingLab.observations, [{ id: 'fizz', prediction: 'Nothing' }])
  assert.equal(act(p, { type: 'MIX' }), p)
  p = act(p, { type: 'NEXT' }, 3)
  assert.equal(p.mixingLab.round, 1); assert.equal(p.mixingLab.phase, 'predict'); assert.equal(p.mixingLab.prediction, null)
  assert.deepEqual(normalizeMixingLab(JSON.parse(JSON.stringify(p.mixingLab))), p.mixingLab)
  assert.equal(resumeDiscovery(p).id, 'mixing-lab')
  assert.match(resumeDiscovery(p).note, /experiment 2 of 5/)
})

test('completion records one first session, replay keeps it, cloud merge keeps the newest draft', () => {
  const p = finish()
  assert.equal(p.mixingLab.phase, 'complete')
  assert.equal(p.sessions.length, 1); assert.equal(p.sessions[0].activityId, 'mixing-lab-first'); assert.equal(p.sessions[0].observations.length, MIX_TOTAL)
  const recap = parentLearningSnapshot(p)
  assert.equal(recap.firstVisit, true); assert.equal(recap.observations.length, MIX_TOTAL)
  assert.match(recap.completed, /all 5 mixing experiments/)
  assert.match(recap.observations[4], /sodium.*predicted sink quietly; observed fizz and flame \(lab only\)/)
  const again = act(p, { type: 'REPLAY' }, 50)
  assert.equal(again.mixingLab.phase, 'predict'); assert.deepEqual(parentLearningSnapshot(again).observations, recap.observations)
  // Like the shadow lesson, a replay in progress is offered as the place to pick up.
  assert.deepEqual(resumeDiscovery(again), { id: 'mixing-lab', note: 'Pick up at experiment 1 of 5.' })
  const merged = mergeProgress(again, finish(30))
  assert.equal(merged.sessions.filter(s => s.activityId === 'mixing-lab-first').length, 1)
  assert.equal(merged.mixingLab.updatedAt, 50)
  assert.equal(parentLearningSnapshot(p, 'junior').active, false); assert.equal(parentLearningSnapshot(p, 'toddler').active, false)
})

test('corrupt mixing records cannot fabricate completion', () => {
  for (const value of [{ round: 4, phase: 'complete', observations: [] }, { round: 9 }, { ...newMixingLab(), phase: 'observe' }, { ...newMixingLab(), observations: [{ id: 'sodium', prediction: 'Fizz and flame' }] }, { round: 0, phase: 'mix', prediction: 'Explode', observations: [] }]) assert.deepEqual(normalizeMixingLab(value), newMixingLab())
  assert.equal(parentLearningSnapshot({ sessions: [{ module: 'mixing-lab', activityId: 'mixing-lab-first', observations: [{ id: 'bad' }, {}, {}, {}, {}], date: 20 }] }).active, false)
})

test('lab-shelf reactions are watch-only and the home prompt is a kitchen one', () => {
  for (const r of MIX_ROUNDS) {
    assert.ok(['kitchen', 'lab'].includes(r.shelf))
    if (r.shelf === 'lab') assert.match(r.home, /Only for scientists/)
    else assert.match(r.home, /with a grown-up/)
    assert.ok(r.choices.length === 2 && r.choices.includes(r.result) || r.id === 'cabbage')
    assert.doesNotMatch(r.explanation, /magic/i)
  }
  assert.match(MIX_ROUNDS.find(r => r.id === 'dryice').explanation, /not smoke|cloud of tiny water drops/)
  assert.deepEqual(MIX_ROUNDS.map(r => r.shelf), ['kitchen', 'kitchen', 'lab', 'lab', 'lab'])
})
