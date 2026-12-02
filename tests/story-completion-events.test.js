import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'

const source = readFileSync(new URL('../src/modules/StoryAdventure.jsx', import.meta.url), 'utf8')
let effect
function visit(node) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'CallExpression' && node.callee.name === 'useEffect') {
    const callback = source.slice(node.arguments[0].start, node.arguments[0].end)
    if (callback.includes('completionTracked')) effect = callback
  }
  Object.values(node).forEach(value => Array.isArray(value) ? value.forEach(visit) : visit(value))
}
visit(parse(source, { sourceType: 'module', plugins: ['jsx'] }))

function fixture(complete = false) {
  const events = []
  const context = vm.createContext({ state: { complete, mode: 'play' }, completionTracked: { current: complete }, trackEvent: (...args) => events.push(args) })
  const run = vm.runInContext(`(${effect})`, context)
  return { events, run, state: context.state }
}

test('each new story ending emits once, including a watch replay', () => {
  const f = fixture()
  f.run()
  f.state.complete = true; f.run(); f.run()
  assert.equal(f.events.length, 1)
  f.state.complete = false; f.run()
  f.state.mode = 'watch'; f.run()
  f.state.complete = true; f.run(); f.run()
  assert.equal(f.events.length, 2)
  assert.equal(f.events[1][0], 'story_adventure_complete')
  assert.deepEqual({ ...f.events[1][1] }, { episode: 'giant-shadow', mode: 'watch' })
})

test('loading a saved ending emits nothing until a replay reaches its own ending', () => {
  const f = fixture(true)
  f.run(); f.run()
  assert.equal(f.events.length, 0)
  f.state.complete = false; f.run(); f.run()
  assert.equal(f.events.length, 0)
  f.state.complete = true; f.run()
  assert.equal(f.events.length, 1)
})
