import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'
import { buildSoundPopCompletion } from '../src/utils/moduleScoring.js'

const source = readFileSync(new URL('../src/modules/SoundPop.jsx', import.meta.url), 'utf8')
const callbacks = {}
function visit(node) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'VariableDeclarator' && ['handleChoice', 'handleBlendPick', 'retryAfterHint', 'nextRound'].includes(node.id?.name)) {
    const fn = node.init.type === 'CallExpression' ? node.init.arguments[0] : node.init
    callbacks[node.id.name] = source.slice(fn.start, fn.end)
  }
  Object.values(node).forEach(value => Array.isArray(value) ? value.forEach(visit) : visit(value))
}
visit(parse(source, { sourceType: 'module', plugins: ['jsx'] }))
function fixture() {
  const awards = [], pending = []
  const context = vm.createContext({
    selected: null, question: { targetWord: 'map', targetKey: 'm' }, streak: 0, score: 0, correctAnswers: 0,
    round: 1, totalRounds: 1, wrongSounds: [], consecutiveWrong: 0,
    roundHadWrongRef: { current: false }, choiceLockedRef: { current: false }, supportedAnswersRef: { current: 0 },
    blendPhase: 'pick', blendPicked: null, blendWord: { word: 'map', sounds: ['m','a','p'] },
    blendScore: 5, blendRound: 5, BLEND_ROUNDS: 6, questionSignaturesRef: { current: new Set() }, timersRef: { current: new Set() },
    avatarTheme: { correct: ['Well done'], wrong: ['Listen again'] }, profileName: 'Synthetic child',
    speak() {}, reactYaagvi() {}, confetti() {}, defer() {}, nextRound() {},
    recordQuestion(){},progressRef:{current:{}},
    timers: {}, activeRef: { current: true },
    buildSoundPopCompletion, buildCorrectWithContextSSML() {}, buildRetrySSML() {}, buildBlendSSML() {},
    getSoundSpeechCue: () => ({ prompt: 'm sound' }),
    speakThenAdvance: (_speak, _text, _options, advance) => pending.push(advance),
    onAddStars: (...args) => awards.push(args),
    pickNextSound: () => 'm', makeQuestion: () => ({ targetWord: 'map', targetKey: 'm' }),
    usedMapRef: { current: {} }, activeSoundKeys: ['m'], sessionsPlayed: 0, questionSignature: () => 'synthetic',
  })
  for (const state of ['Selected','Score','CorrectAnswers','Streak','ConsecutiveWrong','Feedback','WrongSounds','ShowHint','Question','Round','BlendPicked','BlendScore','BlendPhase','BlendDone','BlendRound','BlendWord','BlendTapped']) {
    const key = state[0].toLowerCase() + state.slice(1)
    context[`set${state}`] = value => { context[key] = typeof value === 'function' ? value(context[key]) : value }
  }
  const handlers = Object.fromEntries(Object.entries(callbacks).map(([name, fn]) => [name, vm.runInContext(`(${fn})`, context)]))
  return { ...handlers, context, awards, pending }
}

test('closing a phonics tip unlocks the question without erasing its prior mistake', () => {
  const f = fixture()
  f.handleChoice('sun'); f.pending.shift()()
  f.handleChoice('sun'); f.pending.shift()()
  assert.equal(f.context.showHint, true)
  f.retryAfterHint()
  assert.equal(f.context.selected, null)
  assert.equal(f.context.choiceLockedRef.current, false)
  assert.equal(f.context.roundHadWrongRef.current, true)
  f.handleChoice('map'); f.handleChoice('map'); f.pending.shift()()
  assert.equal(f.awards.length, 1)
  assert.equal(f.awards[0][1], 1)
  const evidence = f.awards[0][2]
  assert.equal(evidence.firstTryCorrect, 0)
  assert.equal(evidence.supportedCorrect, 1)
  assert.equal(evidence.completedCorrect, 1)
  assert.deepEqual([...evidence.struggles], ['m'])
})

test('a fresh sound question resets retry state and preserves first-try credit', () => {
  const f = fixture()
  f.context.roundHadWrongRef.current = true
  f.context.choiceLockedRef.current = true
  f.nextRound()
  f.handleChoice('map'); f.pending.shift()()
  assert.equal(f.awards[0][2].correct, 1)
  assert.equal(f.awards[0][2].supportedCorrect, 0)
})

test('blending picture retries keep six rewards but cannot become six first-try answers', () => {
  const f = fixture()
  f.context.correctAnswers = 4
  f.context.supportedAnswersRef.current = 1
  f.handleBlendPick({ word: 'cat' }); f.pending.shift()()
  f.handleBlendPick({ word: 'map' }); f.handleBlendPick({ word: 'map' }); f.pending.shift()()
  assert.equal(f.awards.length, 1)
  assert.equal(f.awards[0][1], 6)
  const result = f.awards[0][2]
  assert.equal(result.total, 6)
  assert.equal(result.correct, 4)
  assert.equal(result.supportedCorrect, 2)
  assert.equal(result.completedCorrect, 6)
  assert.deepEqual([...result.struggles], ['blend:map'])
})
