import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'

const source = readFileSync(new URL('../src/modules/StarCatch.jsx', import.meta.url), 'utf8')
const callbacks = {}
function visit(node) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'VariableDeclarator' && ['handleStarClick', 'handlePick', 'complete'].includes(node.id?.name)) {
    const fn = node.init.type === 'CallExpression' ? node.init.arguments[0] : node.init
    callbacks[node.id.name] = source.slice(fn.start, fn.end)
  }
  Object.values(node).forEach(value => Array.isArray(value) ? value.forEach(visit) : visit(value))
}
visit(parse(source, { sourceType: 'module', plugins: ['jsx'] }))
function fixture() {
  const awards = [], pending = [], jobs = [], sentences = []
  const context = vm.createContext({
    currentWord: 'the', score: 11, round: 12, totalRounds: 12, setLevel: 1,
    wrongWords: [], caught: new Set(), shaking: new Set(), profileName: 'Synthetic child',
    activeRef: { current: true }, lockedRef: { current: false }, completedRef: { current: false }, awardedRef: { current: false },
    missedRef: { current: false }, firstTryRef: { current: 11 }, supportedRef: { current: 0 },
    speak() {}, confetti() {}, reactYaagvi() {}, nextRound() {}, timers: {},
    recordQuestion(){},
    clearAll: () => { jobs.length = 0 }, track: fn => jobs.push(fn),
    speakThenAdvance: (_s, _t, _o, advance, _bucket, options) => pending.push(() => { if (options.isActive()) advance() }),
    onAddStars: (...args) => awards.push(args), onComplete: (...args) => sentences.push(args),
  })
  for (const state of ['Score', 'Round', 'Caught', 'Shaking', 'Feedback', 'WrongWords', 'Phase', 'Picked', 'Q']) {
    const key = state[0].toLowerCase() + state.slice(1)
    context[`set${state}`] = value => { context[key] = typeof value === 'function' ? value(context[key]) : value }
  }
  Object.entries(callbacks).forEach(([name, fn]) => { context[name] = vm.runInContext(`(${fn})`, context) })
  return { context, awards, pending, jobs, sentences }
}
const right = { id: 0, word: 'the', isTarget: true }, wrong = { id: 1, word: 'to', isTarget: false }

test('word retries preserve rewards, distinguish support and reject duplicate taps', () => {
  const f = fixture(), c = f.context
  c.handleStarClick(wrong); c.handleStarClick(wrong)
  assert.equal(f.jobs.length, 1)
  f.jobs.shift()()
  c.handleStarClick(wrong); f.jobs.shift()()
  c.handleStarClick(right); c.handleStarClick(right)
  assert.equal(f.pending.length, 1)
  f.pending.shift()()
  assert.equal(f.awards.length, 1)
  assert.equal(f.awards[0][1], 12)
  assert.deepEqual({ ...f.awards[0][2], struggles: [...f.awards[0][2].struggles] }, {
    total: 12, correct: 11, firstTryCorrect: 11, supportedCorrect: 1, completedCorrect: 12, struggles: ['the'],
  })
  c.complete()
  assert.equal(f.awards.length, 1)
})

test('a late word feedback ending cannot award after leaving', () => {
  const f = fixture()
  f.context.handleStarClick(right)
  f.context.activeRef.current = false
  f.pending.shift()()
  assert.equal(f.awards.length, 0)
})

test('sentence matching retains a supported result through retries and completes once', () => {
  const f = fixture(), c = f.context
  Object.assign(c, { current: { match: 'cat', text: 'The cat.' }, q: 2, questions: [{}, {}, {}], score: 1 })
  c.supportedRef.current = 1
  c.handlePick('dog'); c.handlePick('dog')
  assert.equal(f.pending.length, 1)
  f.pending.shift()()
  c.handlePick('cat'); c.handlePick('cat')
  f.pending.shift()()
  assert.deepEqual(f.sentences, [[1, 3, 2]])
})

test('leaving during the final sentence cancels its ending callback', () => {
  const f = fixture(), c = f.context
  Object.assign(c, { current: { match: 'cat', text: 'The cat.' }, q: 2, questions: [{}, {}, {}], score: 2 })
  c.handlePick('cat')
  c.activeRef.current = false
  f.pending.shift()()
  assert.equal(f.sentences.length, 0)
})
