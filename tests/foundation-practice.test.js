import test from 'node:test'
import assert from 'node:assert/strict'
import { PRACTICE_ACTIVITIES, applyPractice, normalizePractice, mergeFoundationPractice, practiceRounds } from '../src/utils/foundationPractice.js'
import { PRACTICE_STORIES, practiceLevel } from '../src/utils/practiceContent.js'
import { resumeDiscovery } from '../src/utils/resumeDiscovery.js'
import { parentLearningSnapshot } from '../src/utils/parentLearningSnapshot.js'
import { getClassLessonSteps } from '../src/utils/classroomLesson.js'
import { mergeProgress } from '../src/services/cloudStore.js'

const finish = (id, progress = {}, at = Date.now()) => {
  let p = applyPractice(progress, id, { type: 'START' }, at)
  for (const round of practiceRounds(id, normalizePractice(p.foundationPractice?.[id], id).visit)) {
    p = applyPractice(p, id, { type: 'ANSWER', value: round.answer }, at)
    assert.equal(p.foundationPractice[id].phase, 'review')
    p = applyPractice(p, id, { type: 'NEXT' }, at)
  }
  return p
}
for (const id of Object.keys(PRACTICE_ACTIVITIES)) {
  test(`${id}: completion, replay and cloud merge retain first record without duplicate rewards`, () => {
    const p = finish(id, {}, 100)
    assert.equal(p.sessions.length, 1)
    assert.equal(p.sessions[0].unscored, true)
    const replay = applyPractice(p, id, { type: 'REPLAY' }, 200)
    assert.equal(resumeDiscovery(replay).id, id)
    const again = finish(id, replay, 300)
    assert.equal(again.sessions.length, 1)
    assert.equal(again.foundationPractice[id].report.at, 100)
    const merged = mergeFoundationPractice(replay.foundationPractice, p.foundationPractice)
    assert.equal(merged[id].phase, 'intro')
    assert.equal(merged[id].report.at, 100)
    assert.equal(mergeProgress(replay, p).foundationPractice[id].updatedAt, 200)
    assert.equal(resumeDiscovery(p), null)
  })
}
test('wrong answers and models stay on the same step and are honestly recorded', () => {
  const id = 'reading-practice'
  let p = applyPractice({}, id, { type: 'START' }, 10)
  p = applyPractice(p, id, { type: 'ANSWER', value: 'Under the bed' }, 20)
  assert.equal(normalizePractice(p.foundationPractice[id], id).round, 0)
  p = applyPractice(p, id, { type: 'HELP' }, 30)
  p = applyPractice(p, id, { type: 'ANSWER', value: 'By the window' }, 40)
  assert.deepEqual(p.foundationPractice[id].results[0], { id: 'place', firstTry: false, helped: true })
  assert.match(parentLearningSnapshot(p).help, /1 used the model/)
  assert.match(parentLearningSnapshot(p).help, /does not establish mastery/)
})
test('classroom evidence is exact, dated and limited to the correct age group', () => {
  const p = finish('number-bonds')
  const steps = getClassLessonSteps(p, ['number-bonds', 'word-builder'])
  assert.equal(steps[0].done, true)
  assert.equal(steps[1].done, false)
  assert.equal(getClassLessonSteps(p, ['number-bonds'], 'junior').length, 0)
  assert.equal(getClassLessonSteps(p, ['number-bonds'], 'early', '2000-01-01')[0].done, false)
})
test('five and ten frames include empty and full cases, with consistent parts', () => {
  const rounds = PRACTICE_ACTIVITIES['number-bonds'].rounds
  assert.ok(rounds.some(r => r.answer === 0))
  assert.ok(rounds.some(r => r.part === 0))
  rounds.forEach(r => assert.equal(r.part + r.answer, r.whole))
})
test('malformed full try state normalizes to review rather than an absent question', () => {
  const p = finish('word-builder')
  const state = normalizePractice({ ...p.foundationPractice['word-builder'], phase: 'try' }, 'word-builder')
  assert.equal(state.phase, 'review')
  assert.equal(state.round, 3)
})

// Replays bring new content, and from the 4th and 7th visits the practice steps up.
const replayTimes = (id, times) => {
  let p = finish(id, {}, 1)
  const visits = [p]
  for (let v = 1; v <= times; v++) {
    p = finish(id, applyPractice(p, id, { type: 'REPLAY' }, v * 10), v * 10 + 1)
    visits.push(p)
  }
  return visits
}
test('visit 0 is the original lesson, so first-time children see no change', () => {
  for (const id of Object.keys(PRACTICE_ACTIVITIES)) assert.deepEqual(practiceRounds(id, 0), PRACTICE_ACTIVITIES[id].rounds)
})
for (const id of Object.keys(PRACTICE_ACTIVITIES)) {
  test(`${id}: each replay is a new set of questions and can be finished`, () => {
    const visits = replayTimes(id, 8)
    const signatures = visits.map((_, v) => practiceRounds(id, v).map(r => r.id).join('|'))
    for (let v = 1; v < signatures.length; v++) assert.notEqual(signatures[v], signatures[v - 1], `visit ${v} differs from visit ${v - 1}`)
    const last = visits.at(-1).foundationPractice[id]
    assert.equal(last.phase, 'complete')
    assert.equal(last.visit, 8)
    assert.equal(visits.at(-1).sessions.length, 1, 'still one first-completion record')
    assert.equal(normalizePractice(last, id).report.at, 1, 'the first report survives replays')
  })
  test(`${id}: a half-finished replay rebuilds the same questions after a reload`, () => {
    let p = applyPractice(finish(id, {}, 1), id, { type: 'REPLAY' }, 5)
    p = applyPractice(p, id, { type: 'START' }, 6)
    p = applyPractice(p, id, { type: 'ANSWER', value: practiceRounds(id, 1)[0].answer }, 7)
    const reloaded = normalizePractice(JSON.parse(JSON.stringify(p.foundationPractice[id])), id)
    assert.equal(reloaded.phase, 'review')
    assert.equal(reloaded.visit, 1)
    assert.equal(reloaded.results.length, 1)
  })
}
test('build a word: every visit up to 30 has buildable words with the right letters', () => {
  for (let v = 0; v <= 30; v++) {
    const rounds = practiceRounds('word-builder', v)
    assert.equal(new Set(rounds.map(r => r.id)).size, rounds.length, `no repeated word in visit ${v}`)
    for (const r of rounds) {
      assert.equal(new Set(r.letters).size, r.letters.length, `${r.answer}: one button per letter`)
      for (const letter of r.answer) assert.ok(r.letters.includes(letter), `${r.answer} has ${letter}`)
      assert.ok(r.letters.length > r.answer.length, 'at least one letter is not in the word')
      if (v > 0) assert.notEqual(r.letters.slice(0, r.answer.length).join(''), r.answer, 'letters are not shown in order')
      assert.ok(r.picture && r.clue && r.explanation.startsWith(`${r.answer}:`))
    }
    if (practiceLevel(v) === 3) assert.ok(rounds.some(r => r.answer.length === 4), 'level 3 has four-sound words')
    if (practiceLevel(v) >= 2) assert.ok(rounds.every(r => r.letters.length >= r.answer.length + 2), 'level 2+ has two extra letters')
  }
})
test('number bonds: every visit adds up, has an empty or full frame, and gets wider at level 3', () => {
  for (let v = 0; v <= 30; v++) {
    const rounds = practiceRounds('number-bonds', v)
    assert.equal(new Set(rounds.map(r => r.id)).size, rounds.length)
    rounds.forEach(r => { assert.equal(r.part + r.answer, r.whole); assert.ok(r.part >= 0 && r.answer >= 0) })
    assert.ok(rounds.some(r => r.part === 0 || r.answer === 0), `visit ${v} includes 0`)
    if (practiceLevel(v) === 3) assert.ok(rounds.some(r => ![5, 10].includes(r.whole)), 'level 3 makes 6 to 9 as well')
  }
})
test('reading: every story question can be answered from its choices; level 3 adds the big idea', () => {
  for (const story of PRACTICE_STORIES) {
    for (const round of [...story.rounds, story.deep]) {
      assert.ok(round.choices.includes(round.answer), `${story.id}/${round.id}`)
      assert.equal(new Set(round.choices).size, round.choices.length)
    }
  }
  const stories = new Set(Array.from({ length: 7 }, (_, v) => practiceRounds('reading-practice', v)[0].prompt))
  assert.equal(stories.size, 7, 'the first seven visits are seven different stories')
  assert.equal(practiceRounds('reading-practice', 2).length, 3)
  assert.equal(practiceRounds('reading-practice', 7).length, 4)
})
