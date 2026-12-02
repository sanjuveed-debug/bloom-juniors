import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { parse } from '@babel/parser'

const source = readFileSync(new URL('../src/modules/DirectionalPuzzle.jsx', import.meta.url), 'utf8')
const ast = parse(source, { sourceType: 'module', plugins: ['jsx'] })
const component = ast.program.body.find(node => node.type === 'ExportDefaultDeclaration').declaration
const render = component.body.body.find(node => node.type === 'ReturnStatement')
const declarations = ast.program.body.filter(node => node.type === 'VariableDeclaration')
const script = `${declarations.map(node => source.slice(node.start, node.end)).join('\n')}
  ;(${source.slice(component.start, render.start)}return { runSequence, reset, leave }; })`

function mount(directions = [[1,0],[1,0],[1,0],[0,1],[0,1],[0,1]]) {
  const timers = [], effects = [], awards = [], speech = [], changes = []
  let stateIndex = 0, back = 0
  const moves = directions.map(dir => ({ dir }))
  const create = vm.runInNewContext(script, {
    THEMES: { rumi: {} }, bonusLevel() {}, confetti() {},
    useModuleStart: () => 0,
    useSpeech: () => ({ speak: text => speech.push(text), stopSpeaking() {} }),
    useRef: current => ({ current }), useCallback: fn => fn,
    useEffect: fn => effects.push(fn),
    useState: initial => {
      const index = stateIndex++
      return [index === 2 ? moves : typeof initial === 'function' ? initial() : initial,
        value => changes.push({ index, value })]
    },
    useVisibilityTimers: () => ({ track: fn => timers.push(fn), clearAll: () => { timers.length = 0 } }),
  })
  const app = create({ progress: {}, onAddStars: (...args) => awards.push(args), onBack: () => back++ })
  const cleanups = effects.map(fn => fn()).filter(Boolean)
  return { ...app, timers, awards, speech, changes, back: () => back,
    unmount: () => cleanups.forEach(fn => fn()),
    tick: async () => { assert.ok(timers.length); timers.shift()(); await Promise.resolve() },
  }
}

test('a complete route moves six times and awards once; duplicate Go cannot start another runner', async () => {
  const app = mount()
  const run = app.runSequence()
  await app.runSequence()
  assert.equal(app.timers.length, 1)
  for (let i = 0; i < 6; i++) await app.tick()
  await run
  assert.equal(app.awards.length, 1)
  assert.equal(app.awards[0][0], 'logic')
  assert.equal(app.awards[0][1], 2)
  assert.equal(app.awards[0][2].maxLevel, 1)
})

for (const cancel of ['leave', 'unmount']) test(`${cancel} cancels the final queued move without late speech or rewards`, async () => {
  const app = mount()
  const run = app.runSequence()
  for (let i = 0; i < 5; i++) await app.tick()
  // Also exercise an already-dequeued timer callback racing with cancellation.
  const final = app.timers.shift()
  app[cancel]()
  const before = [app.changes.length, app.speech.length]
  final()
  await run
  assert.deepEqual([app.changes.length, app.speech.length], before)
  assert.equal(app.awards.length, 0)
  assert.equal(app.back(), cancel === 'leave' ? 1 : 0)
})

test('a cancelled runner cannot hijack a new run or turn it into a failure', async () => {
  const app = mount()
  const old = app.runSequence(), oldTick = app.timers.shift()
  app.reset()
  const fresh = app.runSequence()
  const before = app.changes.length
  oldTick()
  await old
  assert.equal(app.changes.length, before)
  for (let i = 0; i < 6; i++) await app.tick()
  await fresh
  assert.equal(app.awards.length, 1)
})

test('wall collisions and short routes still explain failure without rewards and can run again', async () => {
  for (const directions of [[[-1,0]], [[1,0]]]) {
    const app = mount(directions)
    for (let attempt = 0; attempt < 2; attempt++) {
      const run = app.runSequence()
      await app.tick()
      await run
    }
    assert.equal(app.awards.length, 0)
    assert.equal(app.changes.filter(change => change.index === 5 && change.value === 'fail').length, 2)
    assert.ok(app.speech.some(text => /wall|more moves/.test(text)))
  }
})
