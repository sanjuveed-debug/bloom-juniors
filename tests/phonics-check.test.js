import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  PHONICS_GROUPS, PHONICS_SOUNDS, answerPhonicsCheck, choicesFor, currentItem, finishPhonicsCheck,
  newPhonicsCheck, phonemeSsml, phonicsSummary, restorePhonicsCheck,
} from '../src/utils/phonicsCheck.js'

// Plays the check, answering each sound with `rule(key)` (true = right letter).
function play(rule, seed = 42) {
  let state = newPhonicsCheck(seed), guard = 0
  while (!state.done && guard++ < 100) {
    const item = currentItem(state)
    const right = rule(item.key)
    state = answerPhonicsCheck(state, right === null ? null : right ? item.key : item.choices.find(c => c !== item.key), 1000 + guard)
  }
  return state
}

test('every sound has a spoken sound, a word and a picture, and each group is distinct', () => {
  const all = PHONICS_GROUPS.flatMap(g => g.keys)
  assert.equal(new Set(all).size, all.length)
  for (const key of all) {
    const sound = PHONICS_SOUNDS[key]
    assert.ok(sound?.ipa && sound.word && sound.picture, key)
    assert.match(phonemeSsml(key), new RegExp(`ph="${sound.ipa}">${key}</phoneme>`))
  }
})

test('choices: three different options with the answer, never two letters that make the same sound', () => {
  for (const key of PHONICS_GROUPS.flatMap(g => g.keys)) for (let seed = 0; seed < 40; seed++) {
    const choices = choicesFor(key, seed)
    assert.equal(choices.length, 3)
    assert.equal(new Set(choices).size, 3)
    assert.ok(choices.includes(key))
    assert.equal(new Set(choices.map(k => PHONICS_SOUNDS[k].ipa)).size, 3, `${key}: ${choices}`)
  }
  const places = new Set(Array.from({ length: 40 }, (_, seed) => choicesFor('s', seed).indexOf('s')))
  assert.equal(places.size, 3, 'the answer is not always in the same place')
})

test('a confident child goes through all four groups (32 sounds)', () => {
  const state = play(() => true)
  assert.equal(state.done, true)
  const summary = phonicsSummary(state)
  assert.equal(summary.checked.length, 32)
  assert.equal(summary.known.length, 32)
  assert.equal(summary.focus.length, 0)
  assert.equal(summary.stoppedEarly, false)
})

test('a child just starting stops after the first 12 sounds, with the ones to practise listed', () => {
  const knows = new Set(['s', 'a', 't', 'm'])
  const state = play(key => knows.has(key))
  const summary = phonicsSummary(state)
  assert.equal(summary.checked.length, 12)
  assert.deepEqual(summary.known.sort(), [...knows].sort())
  assert.equal(summary.focus.length, 6)
  assert.ok(summary.focus.every(k => !knows.has(k)))
  assert.equal(summary.stoppedEarly, true)
  assert.equal(summary.nextGroup.id, 'more')
})

test('"Not sure" counts as a sound to practise, and finishing early keeps what was checked', () => {
  let state = newPhonicsCheck(7)
  const first = currentItem(state).key
  state = answerPhonicsCheck(state, null)
  assert.equal(state.answers[first], 'practise')
  state = finishPhonicsCheck(state)
  const summary = phonicsSummary(state)
  assert.equal(state.done, true)
  assert.equal(summary.checked.length, 1)
  assert.equal(summary.stoppedEarly, false, 'stopping by choice is not reported as needing practice first')
})

test('a saved check restores mid-way, and broken data starts fresh', () => {
  let state = newPhonicsCheck(9)
  for (let i = 0; i < 5; i++) state = answerPhonicsCheck(state, currentItem(state).key)
  const restored = restorePhonicsCheck(JSON.parse(JSON.stringify(state)))
  assert.deepEqual(currentItem(restored), currentItem(state))
  assert.equal(Object.keys(restored.answers).length, 5)
  for (const bad of [null, {}, { version: 1, seed: 1, group: 9, index: 0 }, { version: 1, seed: 1, group: 0, index: 99 }]) {
    assert.equal(Object.keys(restorePhonicsCheck(bad).answers).length, 0)
  }
})

test('the check page is a real route with its own search page', () => {
  const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8')
  const pages = readFileSync(new URL('../scripts/landing-pages.mjs', import.meta.url), 'utf8')
  const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
  assert.ok(main.includes("=== '/check/phonics'"))
  assert.ok(pages.includes("path: '/check/phonics'"))
  assert.ok(sitemap.includes('<loc>https://bloomjuniors.com/check/phonics</loc>'))
})
