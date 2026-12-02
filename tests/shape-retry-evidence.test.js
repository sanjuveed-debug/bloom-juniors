import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'

const source = readFileSync(new URL('../src/modules/ShapeWorld.jsx', import.meta.url), 'utf8')
const ast = parse(source, { sourceType: 'module', plugins: ['jsx'] })
const callbacks = {}
function visit(node) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'VariableDeclarator' && ['checkTower', 'enterMode', 'handleAnswer', 'leave'].includes(node.id?.name)) {
    const fn = node.init.type === 'CallExpression' ? node.init.arguments[0] : node.init
    callbacks[node.id.name] = source.slice(fn.start, fn.end)
  }
  Object.values(node).forEach(value => Array.isArray(value) ? value.forEach(visit) : visit(value))
}
visit(ast)

function fixture() {
  const awards = [], timers = [], speech = []
  const context = vm.createContext({
    towerPicks: new Set(), towerAttemptsRef: { current: 0 }, completedRef: { current: false }, lockedRef: { current: false },
    TOWER_QUESTION: { answer: ['Cube', 'Cylinder', 'Cuboid'], question: 'Choose flat bottoms and tops' },
    correct: 0, questionMisses: 0, qIdx: 0, questions: [{}], question: { question: 'Which shape?', shape: { fun: 'Look for flat faces.' } },
    strugglesRef: { current: [] }, quizLevel: 1, makeQuestions: () => [{}], profileName: 'Synthetic child',
    track: fn => timers.push(fn), clearAll: () => { timers.length = 0 }, reactYaagvi() {}, confetti() {},
    speak: text => speech.push(text), onAddStars: (...args) => awards.push(args), onBack() {},
  })
  for (const state of ['Selected', 'Feedback', 'TowerPicks', 'TowerChecked', 'TowerFeedback', 'Mode', 'CurrentShape', 'Questions', 'QIdx', 'Correct', 'QuestionMisses']) {
    const name = state[0].toLowerCase() + state.slice(1)
    context[`set${state}`] = value => { context[name] = typeof value === 'function' ? value(context[name]) : value }
  }
  const handlers = Object.fromEntries(Object.entries(callbacks).map(([name, fn]) => [name, vm.runInContext(`(${fn})`, context)]))
  return { ...handlers, context, awards, timers, speech }
}

test('tower is one first-try decision, not three invented trials, and repeated checks award once', () => {
  const f = fixture()
  f.context.towerPicks = new Set(['Cube', 'Cylinder', 'Cuboid'])
  f.checkTower(); f.checkTower()
  assert.equal(f.awards.length, 1)
  assert.equal(f.awards[0][1], 2)
  assert.equal(f.awards[0][2].total, 1)
  assert.equal(f.awards[0][2].firstTryCorrect, 1)
  assert.equal(f.awards[0][2].supportedCorrect, 0)
})

test('tower retries keep encouragement/reward but cannot become first-try accuracy; a new visit resets', () => {
  const f = fixture()
  f.checkTower()
  assert.equal(f.context.towerAttemptsRef.current, 0, 'empty check is ignored')
  f.context.towerPicks = new Set(['Cone'])
  f.checkTower()
  assert.equal(f.awards.length, 0)
  assert.match(f.context.towerFeedback, /flat bottom AND a flat top/)
  f.context.towerPicks = new Set(['Cube', 'Cylinder', 'Cuboid'])
  f.checkTower()
  const result = f.awards[0][2]
  assert.equal(f.awards[0][1], 2)
  assert.equal(result.correct, 0)
  assert.equal(result.supportedCorrect, 1)
  assert.equal(result.completedCorrect, 1)
  assert.equal(result.struggles.length, 1)
  f.enterMode('tower')
  assert.equal(f.context.towerAttemptsRef.current, 0)
  assert.equal(f.context.completedRef.current, false)
})

test('a wrong quiz answer stays available; eventual completion saves first-try and supported evidence', () => {
  const f = fixture()
  f.handleAnswer({ correct: false }); f.timers.shift()()
  assert.equal(f.context.lockedRef.current, false)
  assert.equal(f.context.qIdx, 0)
  f.handleAnswer({ correct: true }); f.timers.shift()()
  const result = f.awards[0][2]
  assert.equal(result.correct, 0)
  assert.equal(result.firstTryCorrect, 0)
  assert.equal(result.supportedCorrect, 1)
  assert.equal(result.completedCorrect, 1)
  assert.match(f.speech.at(-1), /after another look/)
})

test('changing mode or leaving clears a pending quiz finish before it can award', () => {
  for (const cancel of [f => f.enterMode('menu'), f => f.leave()]) {
    const f = fixture()
    f.handleAnswer({ correct: true })
    assert.equal(f.timers.length, 1)
    cancel(f)
    assert.equal(f.timers.length, 0)
    assert.equal(f.awards.length, 0)
  }
})
