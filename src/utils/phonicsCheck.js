import { mulberry32, seededShuffle } from './seededRandom.js'

// A free 5-minute phonics check for FS2 and Year 1 at /check/phonics.
// The child hears a pure sound and taps the letter(s) that make it, or
// "Not sure". It moves on to harder groups only while the child is
// comfortable, and stops early otherwise, so a young child is not faced
// with sounds they have not met. The result shows the grown-up which sounds
// were recognised today and which to practise. It is a quick check, not a
// school assessment, and it is not affiliated with any phonics scheme.

export const PHONICS_GROUPS = [
  { id: 'first', title: 'First letter sounds', keys: ['s', 'a', 't', 'p', 'i', 'n', 'm', 'd', 'g', 'o', 'c', 'k'], continueAt: 8 },
  { id: 'more', title: 'More letter sounds', keys: ['e', 'u', 'r', 'h', 'b', 'f', 'l', 'j'], continueAt: 6 },
  { id: 'two', title: 'Two letters, one sound', keys: ['sh', 'th', 'ch', 'qu', 'ng', 'nk'], continueAt: 4 },
  { id: 'vowels', title: 'Long vowel sounds', keys: ['ay', 'ee', 'igh', 'ow', 'oo', 'ar'], continueAt: null },
]

// ipa drives the spoken sound; word and picture make the result page concrete.
export const PHONICS_SOUNDS = {
  s: { ipa: 's', word: 'snake', picture: '🐍' }, a: { ipa: 'æ', word: 'apple', picture: '🍎' },
  t: { ipa: 't', word: 'tiger', picture: '🐯' }, p: { ipa: 'p', word: 'penguin', picture: '🐧' },
  i: { ipa: 'ɪ', word: 'insect', picture: '🐜' }, n: { ipa: 'n', word: 'net', picture: '🥅' },
  m: { ipa: 'm', word: 'monkey', picture: '🐒' }, d: { ipa: 'd', word: 'dog', picture: '🐕' },
  g: { ipa: 'ɡ', word: 'goat', picture: '🐐' }, o: { ipa: 'ɒ', word: 'octopus', picture: '🐙' },
  c: { ipa: 'k', word: 'cat', picture: '🐱' }, k: { ipa: 'k', word: 'kite', picture: '🪁' },
  e: { ipa: 'ɛ', word: 'egg', picture: '🥚' }, u: { ipa: 'ʌ', word: 'umbrella', picture: '☂️' },
  r: { ipa: 'ɹ', word: 'rabbit', picture: '🐇' }, h: { ipa: 'h', word: 'hat', picture: '🎩' },
  b: { ipa: 'b', word: 'ball', picture: '⚽' }, f: { ipa: 'f', word: 'fish', picture: '🐟' },
  l: { ipa: 'l', word: 'lion', picture: '🦁' }, j: { ipa: 'dʒ', word: 'jet', picture: '✈️' },
  sh: { ipa: 'ʃ', word: 'sheep', picture: '🐑' }, th: { ipa: 'θ', word: 'thumb', picture: '👍' },
  ch: { ipa: 'tʃ', word: 'cheese', picture: '🧀' }, qu: { ipa: 'kw', word: 'queen', picture: '👸' },
  ng: { ipa: 'ŋ', word: 'ring', picture: '💍' }, nk: { ipa: 'ŋk', word: 'think', picture: '🤔' },
  ay: { ipa: 'eɪ', word: 'day', picture: '☀️' }, ee: { ipa: 'iː', word: 'bee', picture: '🐝' },
  igh: { ipa: 'aɪ', word: 'night', picture: '🌙' }, ow: { ipa: 'əʊ', word: 'snow', picture: '❄️' },
  oo: { ipa: 'uː', word: 'zoo', picture: '🦓' }, ar: { ipa: 'ɑː', word: 'star', picture: '⭐' },
}

export const phonemeSsml = key => `<prosody rate="-25%"><phoneme alphabet="ipa" ph="${PHONICS_SOUNDS[key].ipa}">${key}</phoneme></prosody>`

// Three letter choices: the answer and two from the same group that make a
// different sound (c and k sound the same, so never offered together).
export function choicesFor(key, seed) {
  const group = PHONICS_GROUPS.find(g => g.keys.includes(key))
  const rng = mulberry32(seed >>> 0)
  const picked = [key]
  for (const k of seededShuffle(group.keys, Math.floor(rng() * 2 ** 32))) {
    if (picked.length < 3 && !picked.some(p => PHONICS_SOUNDS[p].ipa === PHONICS_SOUNDS[k].ipa)) picked.push(k)
  }
  return seededShuffle(picked, Math.floor(rng() * 2 ** 32))
}

export function newPhonicsCheck(seed = Math.floor(Math.random() * 2 ** 31)) {
  return { version: 1, seed, group: 0, index: 0, answers: {}, done: false, startedAt: 0, finishedAt: 0 }
}

export function currentItem(state) {
  if (state.done) return null
  const group = PHONICS_GROUPS[state.group]
  const order = seededShuffle(group.keys, (state.seed + state.group * 7919) >>> 0)
  const key = order[state.index]
  return { key, group, number: state.index + 1, of: group.keys.length, choices: choicesFor(key, state.seed + state.group * 131 + state.index * 17) }
}

// value is the letters tapped, or null for "Not sure".
export function answerPhonicsCheck(state, value, at = Date.now()) {
  const item = currentItem(state)
  if (!item) return state
  const answers = { ...state.answers, [item.key]: value === item.key ? 'known' : 'practise' }
  let { group, index } = state
  let done = false
  if (index + 1 < item.group.keys.length) index++
  else {
    const known = item.group.keys.filter(k => answers[k] === 'known').length
    const next = item.group.continueAt !== null && known >= item.group.continueAt && group + 1 < PHONICS_GROUPS.length
    if (next) { group++; index = 0 } else done = true
  }
  return { ...state, answers, group, index, done, startedAt: state.startedAt || at, finishedAt: done ? at : 0 }
}

export function finishPhonicsCheck(state, at = Date.now()) {
  return state.done ? state : { ...state, done: true, finishedAt: at }
}

export function restorePhonicsCheck(value) {
  const fresh = newPhonicsCheck()
  if (!value || value.version !== 1 || !Number.isInteger(value.seed) || !Number.isInteger(value.group) || !Number.isInteger(value.index)) return fresh
  if (value.group < 0 || value.group >= PHONICS_GROUPS.length || value.index < 0 || value.index >= PHONICS_GROUPS[value.group].keys.length) return fresh
  const answers = {}
  for (const [key, mark] of Object.entries(value.answers || {})) if (PHONICS_SOUNDS[key] && ['known', 'practise'].includes(mark)) answers[key] = mark
  return { ...fresh, seed: value.seed, group: value.group, index: value.index, answers, done: Boolean(value.done), startedAt: Number(value.startedAt) || 0, finishedAt: Number(value.finishedAt) || 0 }
}

// What the grown-up sees: per group, what was recognised, and up to six
// sounds to practise first, in teaching order.
export function phonicsSummary(state) {
  const groups = PHONICS_GROUPS.map(group => {
    const checked = group.keys.filter(k => state.answers[k])
    return { ...group, checked, known: checked.filter(k => state.answers[k] === 'known'), practise: checked.filter(k => state.answers[k] === 'practise') }
  }).filter(group => group.checked.length > 0)
  const checked = groups.flatMap(g => g.checked)
  const known = groups.flatMap(g => g.known)
  const practise = groups.flatMap(g => g.practise)
  // The check stopped before the next group because this one needs practice first.
  const last = groups.at(-1)
  const stoppedEarly = Boolean(state.done && last && last.continueAt !== null && last.checked.length === last.keys.length && last.known.length < last.continueAt)
  const nextGroup = stoppedEarly ? PHONICS_GROUPS[PHONICS_GROUPS.findIndex(g => g.id === last.id) + 1] || null : null
  return { groups, checked, known, practise, focus: practise.slice(0, 6), stoppedEarly, nextGroup }
}
