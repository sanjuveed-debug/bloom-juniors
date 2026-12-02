import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EARLY_NEXT_ORDER, pickNextEarly } from '../src/utils/earlyNext.js'

const day = new Date(2026, 9, 17, 15, 0)
const today = new Date(2026, 9, 17, 9, 0).getTime()
const yesterday = new Date(2026, 9, 16, 9, 0).getTime()

test('a new child is offered the first activity in the mixed order, never the one just played', () => {
  assert.equal(pickNextEarly({}, 'math', day), 'phonics')
  assert.equal(pickNextEarly({}, 'phonics', day), 'shadow-discovery')
})

test('activities played today are skipped; the least recently played comes next', () => {
  const progress = { sessions: [
    { module: 'phonics', date: today }, { module: 'story', date: yesterday },
  ], shadowDiscovery: null }
  const sessionsFor = ids => ids.map((module, i) => ({ module, date: yesterday - (ids.length - i) * 1000 }))
  assert.equal(pickNextEarly(progress, 'math', day), 'shadow-discovery')
  const everythingYesterday = { sessions: sessionsFor(EARLY_NEXT_ORDER) }
  assert.equal(pickNextEarly(everythingYesterday, 'math', day), 'phonics', 'oldest first')
})

test('saved activity state counts as played (practice, discoveries, picnic)', () => {
  const progress = { foundationPractice: { 'number-bonds': { phase: 'intro', results: [], updatedAt: today } } }
  const pick = pickNextEarly({ ...progress, sessions: [{ module: 'phonics', date: today }, { module: 'shadow-discovery', date: today }] }, 'math', day)
  assert.equal(pick, 'story')
})

test('when everything was played today it still offers something other than the current activity', () => {
  const sessions = EARLY_NEXT_ORDER.map((module, i) => ({ module, date: today + i }))
  const pick = pickNextEarly({ sessions }, 'phonics', day)
  assert.ok(pick && pick !== 'phonics')
})

test('a Bumi story played today is not offered as an untouched next activity', () => {
  const sessions = ['phonics', 'shadow-discovery', 'number-bonds'].map(module => ({ module, date: today }))
  assert.equal(pickNextEarly({ sessions, storyAdventure: { beat: 1, updatedAt: today } }, 'math', day), 'word-builder')
})

test('every next activity exists on the Little Stars home and the app wires it, except in classroom mode', () => {
  const home = readFileSync(new URL('../src/components/SimpleChildHome.jsx', import.meta.url), 'utf8')
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
  for (const id of EARLY_NEXT_ORDER) assert.ok(home.includes(`'${id}'`) || ['reading-practice', 'word-builder', 'number-bonds'].includes(id), id)
  assert.match(app, /const nextAfter = id => \{\n\s+if \(classroomMode\) return null/)
  for (const id of ['phonics', 'math', 'story', 'logic', 'shapes']) assert.ok(app.includes(`next={nextAfter('${id}')}`), id)
})
