import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'

const source = readFileSync(new URL('../src/components/ToddlerChoiceAdventure.jsx', import.meta.url), 'utf8')
const callbacks = {}
function visit(node) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'VariableDeclarator' && ['choose', 'leave'].includes(node.id?.name)) callbacks[node.id.name] = source.slice(node.init.start, node.init.end)
  Object.values(node).forEach(value => Array.isArray(value) ? value.forEach(visit) : visit(value))
}
visit(parse(source, { sourceType: 'module', plugins: ['jsx'] }))
function fixture() {
  const awards = [], pending = [], evidence=[]
  let stopped = 0, left = 0, cleared = 0
  const context = vm.createContext({
    activeRef: { current: true }, lockedRef: { current: false }, completedRef: { current: false }, attemptsRef: { current: 0 },
    questionIndex: 1, questions: [{}, {}], current: {}, answer: 'green', score: 1,
    setSelected() {}, setGuideAnswer() {}, setMascotState() {}, setMessage() {}, setScore() {},
    recordQuestion:outcome=>evidence.push(outcome),
    hintOf: () => 'Look at the colour.', correctSpeechOf: () => 'Green!',
    speak() {}, confetti() {}, stopSpeaking: () => stopped++, onBack: () => left++,
    onDone: (...args) => awards.push(args), timers: { clearAll: () => cleared++ },
    speakThenAdvance: (_s, _t, _o, advance, _bucket, options) => pending.push(() => { if (options.isActive()) advance() }),
  })
  Object.entries(callbacks).forEach(([name, fn]) => { context[name] = vm.runInContext(`(${fn})`, context) })
  return { context, awards, pending, evidence, counts: () => ({ stopped, left, cleared }) }
}
test('Tiny retries retain first-choice rewards and report a supported match once', () => {
  const f = fixture(), c = f.context
  c.choose('red'); c.choose('red')
  assert.equal(f.pending.length, 1)
  f.pending.shift()()
  c.choose('red'); f.pending.shift()()
  c.choose('green'); c.choose('green')
  assert.equal(f.pending.length, 1)
  f.pending.shift()()
  assert.equal(f.awards.length, 1)
  assert.equal(f.awards[0][0], 1)
  assert.equal(f.awards[0][1], 2)
  assert.deepEqual({ ...f.awards[0][2] }, { firstTryCorrect: 1, supportedCorrect: 1, completedCorrect: 2 })
  c.choose('green')
  assert.equal(f.pending.length, 0)
  assert.equal(f.evidence.length,3)
  assert.equal(f.evidence.some(item=>item.firstTry),false)
})
test('Tiny first choices preserve the existing reward quantity', () => {
  const f = fixture()
  f.context.choose('green'); f.pending.shift()()
  assert.equal(f.awards[0][0], 2)
  assert.deepEqual({ ...f.awards[0][2] }, { firstTryCorrect: 2, supportedCorrect: 0, completedCorrect: 2 })
})
test('Tiny exit clears timers and ignores a late voice ending or answer tap', () => {
  const f = fixture()
  f.context.choose('green')
  f.context.leave()
  f.pending.shift()()
  f.context.choose('green')
  assert.equal(f.awards.length, 0)
  assert.equal(f.pending.length, 0)
  assert.deepEqual(f.counts(), { stopped: 2, left: 1, cleared: 1 })
})
