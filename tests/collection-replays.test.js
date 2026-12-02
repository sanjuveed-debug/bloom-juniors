import test from 'node:test'
import assert from 'node:assert/strict'
import { COLLECTION_ADVENTURES, applyCollectionAction, getCollectionRounds, normalizeCollection } from '../src/utils/collectionAdventure.js'
import { basketReplayRounds, snacksReplayRounds, replayLevel } from '../src/utils/collectionReplays.js'
import { mentalChoices, mentalMathRounds, ORIGINAL_MENTAL_ROUNDS } from '../src/utils/mentalMathRounds.js'

// Plays the current visit of an adventure to the end with the right answers.
function playVisit(progress, id, at) {
  for (;;) {
    const entry = normalizeCollection(progress.collectionAdventures?.[id], id)
    const { state } = entry
    if (state.phase === 'complete') return progress
    const round = getCollectionRounds(state)[state.round]
    round.targets.forEach((target, index) => {
      for (let n = state.counts[index]; n < target; n++) progress = applyCollectionAction(progress, id, { type: 'ADD', index }, at++)
    })
    progress = applyCollectionAction(progress, id, { type: 'SUBMIT' }, at++)
    assert.equal(normalizeCollection(progress.collectionAdventures[id], id).state.phase, 'celebrate', `${id} visit ${state.visit || 0} round ${state.round}`)
    progress = applyCollectionAction(progress, id, { type: 'NEXT' }, at++)
  }
}

for (const id of ['basket', 'snacks']) {
  test(`${id}: every replay is a new picnic, survives a save and reload, and keeps the first report`, () => {
    let progress = playVisit({}, id, 1)
    const firstReport = progress.collectionAdventures[id].state.report
    const signatures = [JSON.stringify(COLLECTION_ADVENTURES[id].rounds.map(r => [r.labels, r.targets, r.total]))]
    for (let visit = 1; visit <= 9; visit++) {
      progress = applyCollectionAction(progress, id, { type: 'REPLAY' }, visit * 1000)
      const saved = JSON.parse(JSON.stringify(progress.collectionAdventures[id]))
      const reloaded = normalizeCollection(saved, id)
      assert.equal(reloaded.state.visit, visit, 'the replay is not reset by a reload')
      assert.equal(reloaded.state.phase, 'play')
      signatures.push(JSON.stringify(getCollectionRounds(reloaded.state).map(r => [r.labels, r.targets, r.total])))
      assert.notEqual(signatures.at(-1), signatures.at(-2), `visit ${visit} differs from the one before`)
      progress = playVisit(progress, id, visit * 1000 + 1)
      const done = normalizeCollection(JSON.parse(JSON.stringify(progress.collectionAdventures[id])), id)
      assert.equal(done.state.phase, 'complete')
      assert.deepEqual(done.state.report.results, firstReport.results, 'first-visit report is kept')
    }
    assert.equal(progress.sessions.filter(s => s.activityId === `${id}-first`).length, 1)
  })
}

test('basket lists always fit the pantry, and step up with zero and "one more than"', () => {
  for (let visit = 1; visit <= 40; visit++) {
    const rounds = basketReplayRounds(visit)
    for (const r of rounds) {
      assert.deepEqual(r.labels, ['apples', 'pears'])
      assert.ok(r.targets.every(n => Number.isInteger(n) && n >= 0))
      assert.ok(r.targets[0] + r.targets[1] >= 1 && r.targets[0] + r.targets[1] <= r.total)
    }
    const level = replayLevel(visit)
    if (level >= 2) assert.ok(rounds.some(r => r.targets.includes(0)), `visit ${visit} has a zero`)
    if (level === 3) {
      assert.equal(rounds.length, 3)
      const tricky = rounds[1]
      assert.match(tricky.instruction, /one more (pear|apple) than/)
      assert.equal(Math.abs(tricky.targets[0] - tricky.targets[1]), 1)
    }
  }
})

test('snacks rounds are fair shares with the stated amount left over', () => {
  const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
  for (let visit = 1; visit <= 40; visit++) {
    for (const r of snacksReplayRounds(visit)) {
      assert.ok(r.targets.every(n => n === r.targets[0]), 'everyone gets the same')
      assert.equal(new Set(r.labels).size, r.labels.length)
      assert.ok(r.labels.every(name => ['Pip', 'Wren', 'Momo', 'Bo'].includes(name)), 'only friends with pictures')
      const left = r.total - r.targets.reduce((a, b) => a + b, 0)
      assert.ok(left >= 0 && r.total <= 10)
      assert.ok(r.instruction.includes(`We have ${words[r.total]} `))
      assert.ok(r.instruction.includes(`${words[r.targets[0]]} each`))
      assert.ok(left === 0 ? r.instruction.includes('Will any be left over?') : r.instruction.includes('Leave the extra'))
    }
    if (replayLevel(visit) >= 2) assert.ok(snacksReplayRounds(visit).some(r => r.targets[0] >= 2))
  }
})

test('mental maths: visit 0 unchanged, then new sums each visit that get bigger', () => {
  assert.deepEqual(mentalMathRounds(0), ORIGINAL_MENTAL_ROUNDS)
  let previous = JSON.stringify(ORIGINAL_MENTAL_ROUNDS)
  for (let visit = 1; visit <= 30; visit++) {
    const rounds = mentalMathRounds(visit)
    assert.equal(rounds.length, 5)
    assert.equal(new Set(rounds.map(r => `${r.a}+${r.b}`)).size, 5)
    const max = Math.max(...rounds.map(r => r.a + r.b))
    assert.ok(max <= (visit < 3 ? 7 : 10))
    if (visit >= 6) assert.ok(rounds.every(r => r.b >= 3 && r.a + r.b >= 6))
    assert.notEqual(JSON.stringify(rounds), previous)
    previous = JSON.stringify(rounds)
  }
})

test('mental maths answer buttons include the answer, are distinct and not always in the same place', () => {
  const places = new Set()
  for (let seed = 0; seed < 30; seed++) for (const answer of [2, 3, 7, 10]) {
    const choices = mentalChoices(answer, seed)
    assert.ok(choices.includes(answer))
    assert.equal(new Set(choices).size, 3)
    assert.ok(choices.every(n => n >= 1))
    places.add(choices.indexOf(answer))
  }
  assert.equal(places.size, 3)
})

import { newPicnic, picnicReducer, picnicRoundsFor, restorePicnic, PICNIC_ROUNDS } from '../src/utils/picnicAdventure.js'

function solvePicnicRound(state) {
  const guests = picnicRoundsFor(state.visit || 0)[state.round].guests
  guests.forEach((name, to) => {
    if (Boolean(name) !== state.placements[to]) state = picnicReducer(state, { type: 'TOGGLE', to })
  })
  state = picnicReducer(state, { type: 'SUBMIT' })
  assert.equal(state.phase, 'celebrate')
  return picnicReducer(state, { type: 'NEXT' })
}

test('picnic: visit 0 is the original, each replay seats friends differently, and level 3 starts with a table to fix', () => {
  assert.deepEqual(picnicRoundsFor(0), PICNIC_ROUNDS)
  let state = solvePicnicRound(solvePicnicRound(newPicnic()))
  assert.equal(state.phase, 'complete')
  const firstReport = state.report
  let previous = JSON.stringify(PICNIC_ROUNDS.map(r => r.guests))
  for (let visit = 1; visit <= 12; visit++) {
    state = picnicReducer(state, { type: 'REPLAY' })
    assert.equal(state.visit, visit)
    const rounds = picnicRoundsFor(visit)
    const signature = JSON.stringify(rounds.map(r => r.guests))
    assert.notEqual(signature, previous, `visit ${visit} differs`)
    previous = signature
    for (const round of rounds) {
      const names = round.guests.filter(Boolean)
      assert.equal(new Set(names).size, names.length)
      assert.ok(names.every(name => ['Pip', 'Wren', 'Momo', 'Bo'].includes(name)))
      assert.ok(names.every(name => round.prompt.includes(name) || round.title.includes(name) || !round.prompt.includes('are coming')))
    }
    if (visit >= 6) {
      assert.ok(rounds[1].start, 'level 3 begins the second round with plates already out')
      const wrongSeat = rounds[1].start.some((on, i) => on && !rounds[1].guests[i])
      const missing = rounds[1].start.some((on, i) => !on && rounds[1].guests[i])
      assert.ok(wrongSeat && missing, 'one plate at an empty seat and one friend without a plate')
    }
    state = solvePicnicRound(state)
    if (rounds[1].start) assert.deepEqual(state.placements, rounds[1].start)
    const midway = restorePicnic(JSON.stringify(state))
    assert.equal(midway.visit, visit)
    assert.equal(midway.round, 1)
    state = solvePicnicRound(state)
    assert.equal(state.phase, 'complete')
    const restored = restorePicnic(JSON.stringify(state))
    assert.equal(restored.phase, 'complete')
    assert.deepEqual(restored.report.results, firstReport.results, 'first report kept')
  }
})

import { bonusLevel, shortestRoute } from '../src/utils/puzzleLevels.js'

test('puzzle quest: every level after 12 is a new, solvable maze that stays the same after a reload', () => {
  let previous = ''
  for (let index = 12; index < 120; index++) {
    const level = bonusLevel(index)
    assert.equal(level.id, index + 1)
    assert.ok(shortestRoute(level) >= 8, `level ${index + 1} needs at least 8 moves`)
    assert.ok(level.walls.every(([x, y]) => x >= 0 && y >= 0 && x < level.grid && y < level.grid))
    assert.deepEqual(bonusLevel(index), level)
    const signature = JSON.stringify(level.walls)
    assert.notEqual(signature, previous)
    previous = signature
  }
})
