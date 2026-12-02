import test from 'node:test'
import assert from 'node:assert/strict'
import { getCompletionSummary } from '../src/utils/completionSummary.js'
import { getActivityHomeIdea } from '../src/utils/activityHomeIdeas.js'

test('completion shows the actual reward, including zero and more than three stars', () => {
  assert.equal(getCompletionSummary({ stars: 0 }).stars, 0)
  assert.equal(getCompletionSummary({ stars: 14 }).stars, 14)
  assert.equal(getCompletionSummary({ stars: undefined }).stars, null)
  assert.equal(getCompletionSummary({ stars: Infinity }).stars, null)
  assert.equal(getCompletionSummary({ stars: true }).stars, null)
  assert.equal(getCompletionSummary({ stars: ' ' }).stars, null)
  assert.equal(getCompletionSummary({ stars: -2 }).stars, 0)
})

test('completion never calls an incorrect or incomplete choice set all correct', () => {
  assert.equal(getCompletionSummary({ total: 4, correct: 1 }).text, '1 of 4 choices correct')
  assert.equal(getCompletionSummary({ total: 4, correct: 100 }).text, '4 of 4 choices correct')
  assert.equal(getCompletionSummary({ total: 4 }).text, 'Your activity is complete.')
  assert.equal(getCompletionSummary({ total: 0, correct: 0 }).text, 'Your activity is complete.')
})

test('first choices and retries stay visible without double-counting choices', () => {
  assert.deepEqual(getCompletionSummary({ stars: 14, total: 15, correct: 13, firstTryCorrect: 13, supportedCorrect: 2 }), {
    stars: 14, text: '15 of 15 choices matched', support: '13 on first try · 2 after another go',
  })
  const bounded = getCompletionSummary({ total: 4, correct: 8, firstTryCorrect: 3, supportedCorrect: 8 })
  assert.equal(bounded.text, '4 of 4 choices matched')
  assert.equal(bounded.support, '3 on first try · 1 after another go')
})

test('unscored play never becomes answer accuracy in the celebration', () => {
  for (const module of ['games', 'story', 'exercise']) {
    assert.equal(getCompletionSummary({ module, stars: 2, total: 20, correct: 20 }).text, 'Your activity is complete.')
  }
})

test('take-home ideas cover all age bands and have a concrete fallback', () => {
  assert.match(getActivityHomeIdea('colours'), /two things/)
  assert.match(getActivityHomeIdea('tricky'), /book/)
  assert.match(getActivityHomeIdea('fractions'), /equal parts/)
  assert.match(getActivityHomeIdea('unknown'), /draw one thing/)
})
