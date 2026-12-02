import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'
import { advanceQuestFrame, buildGameResult } from '../src/utils/gameArena.js'
import { averageSessionAccuracy, sessionAccuracy } from '../src/utils/sessionAccuracy.js'
import { buildParentProgressStory } from '../src/utils/parentProgressStory.js'
import { buildDigestPayload } from '../src/utils/weeklyDigest.js'
import { buildDigestHtml } from '../functions/api/weekly-digest.js'

test('arcade points have bounded game rewards and no answer-count fields', () => {
  const result = buildGameResult('quest', 150, 150)
  assert.deepEqual(result, { game: 'quest', points: 150, maxPoints: 150, stars: 3, xp: 30 })
  assert.equal('correct' in result, false)
  assert.equal('total' in result, false)
  assert.equal(buildGameResult('quest', Infinity, NaN).points, 0)
  assert.equal(buildGameResult('quest', 500, 150).points, 150)
  assert.equal(buildGameResult('quest', -5, 150).points, 0)
})

const item = (id, extra = {}) => ({ id, lane: 1, y: 75, speed: 1, correct: true, questionIndex: 0, ...extra })
test('two catches in the same frame produce one answer and clear old falling answers', () => {
  const items = [item(1), item(2)]
  const frame = advanceQuestFrame(items, 1, 0)
  assert.equal(frame.hit.id, 1)
  assert.deepEqual(frame.items, [])
  assert.equal(items[0].y, 75, 'input remains unchanged')
})
test('collision cooldown, stale questions and missed/offscreen items are handled without extra lives lost', () => {
  const inputs = [item(1, { correct: false }), item(2), item(3, { y: 105 }), item(4, { questionIndex: -1 })]
  const frame = advanceQuestFrame(inputs, 1, 0)
  assert.equal(frame.hit.id, 1)
  assert.deepEqual(frame.items.map(i => i.id), [2])
  const protectedFrame = advanceQuestFrame(inputs, 1, 0, false)
  assert.equal(protectedFrame.hit, null)
  assert.deepEqual(protectedFrame.items.map(i => i.id), [1, 2])
  assert.equal(advanceQuestFrame([item(1)], 0, 0).hit, null)
})

test('actual junior callback records points without adaptive trials or hundreds of stars', () => {
  const source = readFileSync(new URL('../src/ks2/KS2App.jsx', import.meta.url), 'utf8')
  const ast = parse(source, { sourceType: 'module', plugins: ['jsx'] })
  let callback
  function walk(node) {
    if (!node || typeof node !== 'object') return
    if (node.type === 'VariableDeclarator' && node.id?.name === 'handleGameDone') callback = node.init.arguments[0]
    for (const value of Object.values(node)) if (Array.isArray(value)) value.forEach(walk); else if (value && typeof value === 'object') walk(value)
  }
  walk(ast)
  let progress = { totalStars: 5, learningJourney: { skills: { games: { attempts: 12, mastery: 50 } } } }
  const sessions = []
  const complete = vm.runInNewContext(`(${source.slice(callback.start, callback.end)})`, {
    buildGameResult, profileId: 'synthetic', todayKey: '2026-12-02', update: fn => { progress = fn(progress) },
    logSession: data => sessions.push(data), recordInterestComplete: value => value,
    trackActivityComplete() {}, confetti() {}, getKS2Treasure: () => 20, awardBloomCoin: value => ({ progress: value }),
    recordAdaptiveSession: () => { throw Error('Arcade play must not create learning accuracy') },
    window: { dispatchEvent() {} }, CustomEvent: class {},
  })
  complete(buildGameResult('quest', 150, 150))
  assert.equal(progress.totalStars, 8)
  assert.equal(progress.games.gamePoints, 150)
  assert.equal(progress.games.lastAccuracy, null)
  assert.equal(progress.learningJourney.skills.games.attempts, 12, 'historic evidence is retained, never increased by game points')
  assert.equal(sessions[0].gamePoints, 150)
  for (const key of ['correct', 'total', 'accuracy']) assert.equal(key in sessions[0], false)
})

test('games, missing scores and null accuracy cannot inflate or dilute answer accuracy', () => {
  const sessions = [{ module: 'reading', accuracy: 80 }, { module: 'games', correct: 150, total: 150, accuracy: 100 }, { module: 'story', accuracy: null }]
  assert.equal(averageSessionAccuracy(sessions), 80)
  assert.equal(sessionAccuracy({ module: 'math', correct: 2, total: 4 }), 50)
  assert.equal(sessionAccuracy({ module: 'math', accuracy: null }), null)
  assert.equal(averageSessionAccuracy(sessions.slice(1)), null)
})
test('legacy game mastery cannot become a strongest learning skill or weekly accuracy', () => {
  const at = Date.now()
  const progress = { sessions: [
    { module: 'games', accuracy: 100, correct: 150, total: 150, stars: 150, date: at },
    { module: 'reading', accuracy: 80, total: 5, stars: 3, date: at - 1000 },
  ], learningJourney: { skills: { games: { mastery: 100, attempts: 150 }, reading: { mastery: 80, attempts: 5 } } } }
  const story = buildParentProgressStory(progress, 'Synthetic child', 'junior', at)
  assert.equal(story.current.accuracy, 80)
  assert.equal(story.skills.strongest.id, 'reading')
  const digest = buildDigestPayload({ progress, profileName: 'Synthetic child', parentEmail: 'parent@example.test' })
  assert.equal(digest.modules.find(m => m.label === 'Game Arena').accuracy, null)
  const html = buildDigestHtml(digest)
  assert.ok(html.includes('Not scored'))
  assert.equal(html.includes('null%'), false)
  assert.ok(html.includes('No answer accuracy recorded'))
})
