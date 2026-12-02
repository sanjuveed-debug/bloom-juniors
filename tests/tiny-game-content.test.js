import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildTinySession, pickNextTinyGame, lookAlike,
  TINY_GAME_IDS, TINY_PICTURES, TINY_COLOURS, TINY_SHAPES, TINY_LETTERS,
} from '../src/toddler/tinyGameContent.js'

const SEEDS = [1, 20261011, 987654321, 4242]
const PLAYS = Array.from({ length: 12 }, (_, played) => played)
const sessions = id => SEEDS.flatMap(seed => PLAYS.map(played => ({ seed, played, questions: buildTinySession(id, played, seed) })))

for (const id of TINY_GAME_IDS) {
  test(`${id}: sessions grow from 4 to 6 to 8 questions`, () => {
    for (const { played, questions } of sessions(id)) {
      assert.equal(questions.length, played < 3 ? 4 : played < 6 ? 6 : 8, `play ${played}`)
    }
  })

  test(`${id}: every question has three different choices and one right answer`, () => {
    for (const { played, seed, questions } of sessions(id)) {
      for (const question of questions) {
        const where = `${id} play ${played} seed ${seed}: ${question.id}`
        assert.equal(question.options.length, 3, where)
        assert.equal(new Set(question.options).size, 3, where)
        assert.equal(question.options.filter(option => option === question.answer).length, 1, where)
        assert.ok(question.prompt && question.speech && question.hint && question.correctSpeech, `${where} has all its words`)
        assert.ok(!/undefined|\[object/.test(question.prompt + question.speech + question.hint + question.correctSpeech), where)
      }
    }
  })

  test(`${id}: every choice can be drawn, and no two choices look alike`, () => {
    for (const { questions } of sessions(id)) {
      for (const question of questions) {
        for (const option of question.options) {
          if (question.optionStyle === 'picture') assert.ok(TINY_PICTURES[option], `${option} needs a picture (${question.id})`)
          if (question.optionStyle === 'swatch') assert.ok(TINY_COLOURS[option], `${option} needs a colour (${question.id})`)
          if (question.optionStyle === 'shape') assert.ok(TINY_SHAPES.includes(option), `${option} needs a shape (${question.id})`)
          if (question.optionStyle === 'number') assert.ok(Number.isInteger(option) && option >= 1, `${option} is a number (${question.id})`)
          if (question.optionStyle === 'letter') assert.ok(TINY_LETTERS.some(item => item.letter === option), `${option} is a letter (${question.id})`)
        }
        if (question.optionStyle === 'picture') {
          assert.equal(new Set(question.options.map(option => TINY_PICTURES[option])).size, 3, `${question.id} shows three different pictures`)
        }
        for (const a of question.options) for (const b of question.options) {
          assert.ok(!lookAlike(a, b), `${a} and ${b} are too alike to show together (${question.id})`)
        }
      }
    }
  })

  test(`${id}: the question picture never gives the answer away in a listening question`, () => {
    for (const { questions } of sessions(id)) {
      for (const question of questions) {
        if (question.visual.type !== 'listen' || question.optionStyle !== 'picture') continue
        assert.notEqual(question.visual.icon, TINY_PICTURES[question.answer], question.id)
      }
    }
  })

  test(`${id}: the first plays are recognition, later plays add thinking questions`, () => {
    for (const { played, questions } of sessions(id)) {
      const kinds = questions.map(question => question.kind)
      if (played < 3) assert.deepEqual([...new Set(kinds)], ['know'], `play ${played} is recognition only`)
      else assert.ok(kinds.includes('think'), `play ${played} includes a thinking question`)
      if (played >= 6) assert.ok(kinds.filter(kind => kind !== 'know').length >= 5, `play ${played} is mostly thinking`)
    }
  })

  test(`${id}: one play never asks for the same answer twice in the same way`, () => {
    for (const { questions } of sessions(id)) {
      const seen = new Set()
      for (const question of questions) {
        const key = `${question.kind}:${question.answer}`
        assert.ok(!seen.has(key), `${key} repeated`)
        seen.add(key)
      }
    }
  })

  test(`${id}: playing again straight away brings different recognition questions`, () => {
    for (const seed of SEEDS) {
      for (const played of [0, 1]) {
        const first = buildTinySession(id, played, seed).filter(question => question.kind === 'know').map(question => question.id)
        const second = buildTinySession(id, played + 1, seed).filter(question => question.kind === 'know').map(question => question.id)
        assert.equal(first.filter(item => second.includes(item)).length, 0, `${id} seed ${seed}: play ${played} and ${played + 1} overlap`)
      }
    }
  })

  test(`${id}: the same play on the same day is the same session`, () => {
    assert.deepEqual(buildTinySession(id, 4, 77), buildTinySession(id, 4, 77))
  })
}

test('counting stays within reach: to 5, then 8, then 10', () => {
  for (const seed of SEEDS) {
    for (const [played, limit] of [[0, 5], [2, 5], [3, 8], [5, 8], [6, 10], [11, 10]]) {
      for (const question of buildTinySession('numbers', played, seed)) {
        assert.ok(question.answer >= 1 && question.answer <= limit, `play ${played}: ${question.answer} is within ${limit}`)
        assert.deepEqual(question.options, [...question.options].sort((a, b) => a - b), 'number choices are in order')
        if (question.kind === 'stretch') assert.equal(question.answer, question.visual.count + question.visual.extra)
      }
    }
  }
})

test('a letter sound question never offers a letter that makes the same sound', () => {
  for (const seed of SEEDS) {
    for (const played of [3, 4, 5, 6, 9]) {
      for (const question of buildTinySession('alphabet', played, seed)) {
        if (question.optionStyle !== 'letter') continue
        const hard = ['C', 'K', 'Q']
        assert.ok(question.options.filter(option => hard.includes(option)).length <= 1, question.id)
      }
    }
  }
})

test('the next game is always a different one', () => {
  for (const current of TINY_GAME_IDS) {
    const next = pickNextTinyGame({}, current, '2026-10-11')
    assert.notEqual(next, current)
    assert.ok(TINY_GAME_IDS.includes(next))
  }
})

test('the next game is one not played today, and the least played of those', () => {
  const today = '2026-10-11'
  const progress = {
    colours: { played: 9, lastPlayedDate: today },
    shapes: { played: 4, lastPlayedDate: '2026-10-10' },
    numbers: { played: 1, lastPlayedDate: '2026-10-09' },
    animals: { played: 0, lastPlayedDate: today },
    fruits: { played: 6 },
    bodyparts: { played: 3 },
    alphabet: { played: 2 },
  }
  assert.equal(pickNextTinyGame(progress, 'colours', today), 'numbers')
  // Everything else already played today: fall back to the least played other game.
  const allToday = Object.fromEntries(TINY_GAME_IDS.map((id, index) => [id, { played: index + 1, lastPlayedDate: today }]))
  assert.equal(pickNextTinyGame(allToday, 'colours', today), 'shapes')
  assert.equal(pickNextTinyGame(allToday, 'shapes', today), 'colours')
})
