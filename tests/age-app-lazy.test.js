import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// A React.lazy component declared inside a render function is a new component
// type on every render, so React remounts everything under it. For the 3-4 and
// 7-9 apps that meant any parent re-render could restart a child's activity.
const source = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')

test('every lazy component in App.jsx is declared once at module scope', () => {
  const lines = source.split(/\r?\n/).filter(line => line.includes('React.lazy('))
  assert.ok(lines.length > 0)
  for (const line of lines) {
    assert.match(line, /^const \w+\s*= React\.lazy\(/, `declared inside a function: ${line.trim()}`)
  }
})

test('the 3-4 and 7-9 apps are each loaded by a single lazy declaration', () => {
  assert.equal(source.match(/React\.lazy\(\(\) => import\('\.\/ks2\/KS2App'\)\)/g)?.length, 1)
  assert.equal(source.match(/React\.lazy\(\(\) => import\('\.\/toddler\/ToddlerApp'\)\)/g)?.length, 1)
})
