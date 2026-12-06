import test from 'node:test'
import assert from 'node:assert/strict'
import { getChildJourney, getChildJourneyCompletion } from '../src/utils/childJourney.js'
import { applyCollectionAction, COLLECTION_ADVENTURES } from '../src/utils/collectionAdventure.js'
import { applyMarketAction } from '../src/utils/marketMission.js'
import { applyStoryAdventure } from '../src/utils/storyAdventure.js'
import { mergeProgress } from '../src/services/cloudStore.js'

function collection(progress, id) {
  let p = progress
  for (const round of COLLECTION_ADVENTURES[id].rounds) {
    if (id === 'tiny') p = applyCollectionAction(p, id, { type: 'CHOOSE', index: round.targets.findIndex(Boolean) }, 1000)
    else {
      for (const [index, count] of round.targets.entries()) for (let n = 0; n < count; n++) p = applyCollectionAction(p, id, { type: 'ADD', index }, 1000)
      p = applyCollectionAction(p, id, { type: 'SUBMIT' }, 1000)
    }
    p = applyCollectionAction(p, id, { type: 'NEXT' }, 1000)
  }
  return p
}

test('each age gets one next stop; malformed and unrelated sessions do not advance it', () => {
  for (const [age, first] of [['toddler', 'tiny-picnic'], ['early', 'picnic'], ['junior', 'market']]) {
    const p = { sessions: [null, { module: 'alphabet', date: 'bad' }, { module: 'arcade', date: 2000 }] }
    const snapshot = structuredClone(p)
    const journey = getChildJourney(p, age)
    assert.equal(journey.current.id, first)
    assert.equal(journey.completed, 0)
    assert.equal(new Set(journey.stops.map(s => s.id)).size, journey.total)
    assert.deepEqual(p, snapshot)
  }
})

test('real Tiny completion moves Home to Letter Tree; reload, stale merge and replay retain the discovery', () => {
  const p = collection({}, 'tiny')
  assert.ok(p.collectionAdventures.tiny.state.report)
  const journey = getChildJourney(p, 'toddler')
  assert.equal(journey.current.id, 'alphabet')
  assert.equal(journey.completed, 1)
  const replay = applyCollectionAction(p, 'tiny', { type: 'REPLAY' }, 3000)
  for (const saved of [JSON.parse(JSON.stringify(p)), replay, mergeProgress(p, {})]) {
    assert.equal(getChildJourney(saved, 'toddler').completed, 1)
    assert.equal(getChildJourney(saved, 'toddler').current.id, 'alphabet')
  }
})

test('collection maths evidence does not falsely complete the Number World stop', () => {
  const p = collection(collection({}, 'basket'), 'snacks')
  const j = getChildJourney(p)
  assert.equal(j.stops.find(s => s.id === 'basket').done, true)
  assert.equal(j.stops.find(s => s.id === 'snacks').done, true)
  assert.equal(j.stops.find(s => s.id === 'math').done, false)
  assert.equal(j.current.id, 'picnic')
})

test('story participation completes its trail stop without inventing a scored session', () => {
  let p = applyStoryAdventure({}, { type: 'START', mode: 'watch' }, 1000)
  assert.equal(getChildJourney(p).current.id, 'story')
  assert.equal(getChildJourney(p).completed, 0)
  for (let i = 0; i < 8; i++) p = applyStoryAdventure(p, { type: 'NEXT' }, 2000 + i)
  const j = getChildJourney(p)
  assert.equal(j.stops.find(s => s.id === 'story').done, true)
  assert.equal(j.current.id, 'picnic')
  assert.equal(p.sessions, undefined)
})

test('Junior market completion advances to reading and generic replays do not skip other subjects', () => {
  let p = {}
  const action = a => { p = applyMarketAction(p, a, 1000) }
  for (let i = 0; i < 4; i++) { action({ type: 'QUANTITY', id: 'banana', delta: 1 }); action({ type: 'QUANTITY', id: 'water', delta: 1 }) }
  action({ type: 'CHECK_PLAN' }); action({ type: 'ANSWER', value: '8' }); action({ type: 'CHECK' })
  action({ type: 'ANSWER', value: '4' }); action({ type: 'CHECK' }); action({ type: 'FINISH', reason: 'save' })
  assert.ok(p.marketMission.state.report)
  assert.equal(getChildJourney(p, 'junior').current.id, 'reading')
  p.sessions.push({ module: 'reading', date: 2000 }, { module: 'reading', date: 3000 })
  assert.equal(getChildJourney(p, 'junior').current.id, 'timestables')
  assert.equal(getChildJourney(p, 'junior').completed, 2)
})

test('finishing the first trail offers new missions without silently repeating old stops', () => {
  let p = collection({}, 'tiny')
  const j = getChildJourney(p, 'toddler')
  p.sessions.push(...j.stops.slice(1).map(stop => ({ module: stop.id, date: 2000 })))
  const finished = getChildJourney(p, 'toddler')
  assert.equal(finished.current.id, 'mission-toddler-bridge-0')
  assert.equal(finished.completed, 0)
  assert.equal(finished.total,36)
})

test('completion preview uses the same unique discoveries and next stop as Home', () => {
  const p = collection({}, 'tiny')
  const summary = getChildJourneyCompletion(p, 'toddler', 'alphabet')
  const home = getChildJourney({ ...p, sessions: [...p.sessions, { module: 'alphabet', date: 5000 }] }, 'toddler')
  assert.deepEqual(summary, { completed: home.completed, total: home.total, nextTitle: home.current.name, complete: false })
  assert.equal(summary.total, 8)
  assert.equal(summary.nextTitle, 'Counting Falls')
})

test('entering the new mission trail retains the count of earlier completed discoveries',()=>{
  for(const [age,modules]of [['early',['phonics','math','shapes']],['toddler',['alphabet','colours','animals']],['junior',['reading','timestables','spelling']]]){
    const p={sessions:modules.map((module,index)=>({module,date:100+index}))}
    const trail=getChildJourney(p,age)
    assert.equal(trail.previouslyExplored,3)
    assert.equal(trail.completed,0)
    assert.equal(trail.chapter,'Bumi’s next adventures')
    assert.ok(trail.current.id.startsWith('mission-'))
    assert.equal(p.sessions.length,3)
  }
})
