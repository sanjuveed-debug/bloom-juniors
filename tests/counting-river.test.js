import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'
const source = readFileSync(new URL('../src/components/CountingRiver.jsx', import.meta.url), 'utf8')
const callbacks = {}
function visit(node) {
  if (!node || typeof node !== 'object') return
  if (node.type === 'VariableDeclarator' && ['count', 'reset'].includes(node.id?.name)) callbacks[node.id.name] = source.slice(node.init.start, node.init.end)
  Object.values(node).forEach(value => Array.isArray(value) ? value.forEach(visit) : visit(value))
}
visit(parse(source, { sourceType: 'module', plugins: ['jsx'] }))
function fixture(extra = {}) {
  const notices = [], changes = []
  const context = vm.createContext({ disabled: false, document: { hidden: false }, window: { matchMedia: () => ({ matches: false }) },
    countedRef: { current: [] }, setCounted: value => changes.push([...value]), setPointerMotion() {}, onCounted: value => notices.push(value), ...extra })
  Object.entries(callbacks).forEach(([name, fn]) => { context[name] = vm.runInContext(`(${fn})`, context) })
  return { context, changes, notices }
}
const pointer = { detail: 1, currentTarget: { getBoundingClientRect: () => ({ left: 10, top: 20, width: 50, height: 50 }) } }
test('each object counts once even when tapped rapidly, and numbers keep their order', () => {
  const f = fixture()
  f.context.count(2, pointer); f.context.count(2, pointer); f.context.count(0, pointer)
  assert.deepEqual(f.changes, [[2], [2, 0]])
  assert.equal(f.notices.length, 2)
})
test('start again clears the count and allows an object to count once anew', () => {
  const f = fixture()
  f.context.count(0, pointer); f.context.reset(); f.context.count(0, pointer)
  assert.deepEqual(f.changes, [[0], [], [0]])
})
test('hidden or feedback-disabled counting cannot change the scene', () => {
  for (const overrides of [{ disabled: true }, { document: { hidden: true } }]) {
    const f = fixture(overrides)
    f.context.count(0, pointer)
    f.context.reset()
    assert.deepEqual(f.changes, [])
    assert.deepEqual(f.notices, [])
  }
})
test('keyboard and reduced-motion counting retain the count without a companion motion cue', () => {
  for (const [overrides, event] of [[{}, { ...pointer, detail: 0 }], [{ window: { matchMedia: () => ({ matches: true }) } }, pointer]]) {
    const f = fixture(overrides)
    f.context.count(0, event)
    assert.deepEqual(f.changes, [[0]])
    assert.deepEqual(f.notices, [])
  }
})
