import { buildNumberWorldCompletion } from './numberWorldSession.js'
import { mulberry32, seededShuffle } from './seededRandom.js'

export const PICNIC_STORAGE_KEY = 'bloom:picnic-preview:v1'
export const PICNIC_ROUNDS = [
  { guests: ['Pip', 'Wren', null, 'Momo', 'Bo', null], title: 'A place for every friend', prompt: 'Can you give each friend one plate?' },
  { guests: [null, 'Bo', null, 'Pip', null, 'Momo'], title: 'A new little picnic', prompt: 'Wren has flown home. Can you set these places?' },
]
const emptyPlaces = () => Array(6).fill(false)

// Replays (visit 1+) seat the friends differently each time. From the 4th play
// more friends come and someone leaves; from the 7th, Bumi has set the second
// table wrongly and the child repairs it. Rounds depend only on the visit.
const FRIENDS = ['Pip', 'Wren', 'Momo', 'Bo']
const listNames = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
function seatGuests(names, rng) {
  const seats = seededShuffle([0, 1, 2, 3, 4, 5], Math.floor(rng() * 2 ** 32)).slice(0, names.length)
  const guests = Array(6).fill(null)
  names.forEach((name, i) => { guests[seats[i]] = name })
  return guests
}
export function picnicRoundsFor(visit = 0) {
  const v = Number.isInteger(visit) && visit > 0 ? Math.min(visit, 9999) : 0
  if (!v) return PICNIC_ROUNDS
  const rng = mulberry32((v * 2654435761 + 41) >>> 0)
  const level = v < 3 ? 1 : v < 6 ? 2 : 3
  const order = seededShuffle(FRIENDS, Math.floor(rng() * 2 ** 32))
  const firstCount = level === 1 ? 3 : 4
  const first = order.slice(0, firstCount)
  const firstGuests = seatGuests(first, rng)
  const round0 = { guests: firstGuests, title: 'A new picnic', prompt: `${listNames(first)} are coming. Can you give each friend one plate?` }
  if (level === 1) {
    const second = order.slice(1, 4)
    const left = first.filter(name => !second.includes(name)), came = second.filter(name => !first.includes(name))
    return [round0, { guests: seatGuests(second, rng), title: 'Friends swap places', prompt: `${left.join(' and ')} went home and ${came.join(' and ')} came to play. Can you set these places?` }]
  }
  const leaving = order[Math.floor(rng() * 4)]
  const stay = first.filter(name => name !== leaving)
  // Same seats as before, minus the friend who left: the child must notice which plate is spare.
  const secondGuests = firstGuests.map(name => name === leaving ? null : name)
  if (level === 2) return [round0, { guests: secondGuests, title: `${leaving} has gone home`, prompt: `${leaving} has gone home. Set the table again for ${listNames(stay)}.` }]
  // Level 3: Bumi has set the table, with one plate at an empty seat and one friend without a plate.
  const filled = secondGuests.map(Boolean)
  const empties = filled.flatMap((on, i) => on ? [] : [i]), friends = filled.flatMap((on, i) => on ? [i] : [])
  const start = [...filled]
  start[empties[Math.floor(rng() * empties.length)]] = true
  start[friends[Math.floor(rng() * friends.length)]] = false
  return [round0, { guests: secondGuests, start, title: 'Bumi set the table', prompt: `${leaving} has gone home, and Bumi set the table in a hurry. Fix it so each friend has one plate.` }]
}
const startPlaces = (visit, round) => { const start = picnicRoundsFor(visit)[round]?.start; return start ? [...start] : emptyPlaces() }
export const newPicnic = () => ({ version: 1, round: 0, phase: 'play', placements: emptyPlaces(), attempts: 0, helped: false, firstCorrect: null, lastKey: null, feedback: null, results: [], report: null, practice: false })
export function checkPlaces(placements, round, visit = 0) {
  const guests = picnicRoundsFor(visit)[round].guests
  const missing = guests.flatMap((name, i) => name && !placements[i] ? [i] : [])
  const extra = guests.flatMap((name, i) => !name && placements[i] ? [i] : [])
  return { correct: missing.length === 0 && extra.length === 0, missing, extra }
}
export function picnicReport(results) {
  const independent = results.filter(r => r.attempts === 1 && !r.helped).length
  return { results, ...buildNumberWorldCompletion({ firstTryCorrect: independent, supportedCorrect: results.length - independent, totalRounds: 2, operation: 'one-to-one matching', questionSignatures: ['picnic-four', 'picnic-three'] }).sessionData }
}
export function picnicReducer(state, action) {
  if (action.type === 'REPLAY' && state.phase === 'complete') {
    const visit = Math.min(9999, (state.visit || 0) + 1)
    return { ...newPicnic(), practice: true, report: state.report, visit, placements: startPlaces(visit, 0) }
  }
  if (action.type === 'NEXT' && state.phase === 'celebrate') {
    if (state.round === 1) return { ...state, phase: 'complete', report: state.report || picnicReport(state.results) }
    return { ...state, round: 1, phase: 'play', placements: startPlaces(state.visit || 0, 1), attempts: 0, helped: false, firstCorrect: null, lastKey: null, feedback: null }
  }
  if (state.phase !== 'play') return state
  if (action.type === 'HELP') return { ...state, helped: true }
  if (action.type === 'TOGGLE' || action.type === 'PLACE' || action.type === 'MOVE') {
    const to = action.to
    if (!Number.isInteger(to) || to < 0 || to > 5) return state
    const placements = [...state.placements]
    if (action.type === 'MOVE') {
      if (!Number.isInteger(action.from) || action.from < 0 || action.from > 5 || !placements[action.from] || placements[to]) return state
      placements[action.from] = false
    }
    placements[to] = action.type === 'TOGGLE' ? !placements[to] : true
    return { ...state, placements, feedback: null }
  }
  if (action.type === 'SUBMIT') {
    if (!state.placements.some(Boolean)) return { ...state, feedback: { empty: true, missing: [], extra: [] } }
    const key = state.placements.map(Number).join('')
    const feedback = checkPlaces(state.placements, state.round, state.visit || 0)
    const attempts = state.attempts + (state.lastKey === key ? 0 : 1)
    const next = { ...state, feedback, attempts, lastKey: key, firstCorrect: state.firstCorrect ?? feedback.correct }
    if (!feedback.correct) return next
    return { ...next, phase: 'celebrate', results: [...state.results, { round: state.round, attempts, helped: state.helped, firstCorrect: next.firstCorrect }] }
  }
  return state
}

// Only restore internally consistent, anonymous preview data; never trust a stored score.
export function restorePicnic(raw) {
  try {
    const s = JSON.parse(raw)
    const validResult = (r, i) => r?.round === i && Number.isInteger(r.attempts) && r.attempts > 0 && typeof r.helped === 'boolean' && r.firstCorrect === (r.attempts === 1)
    if (!s || s.version !== 1 || (s.visit !== undefined && !(Number.isInteger(s.visit) && s.visit >= 0 && s.visit <= 9999)) || ![0, 1].includes(s.round) || !['play', 'celebrate', 'complete'].includes(s.phase) || typeof s.practice !== 'boolean' || typeof s.helped !== 'boolean' || !Array.isArray(s.placements) || s.placements.length !== 6 || !s.placements.every(p => typeof p === 'boolean') || !Number.isInteger(s.attempts) || s.attempts < 0 || ![null, true, false].includes(s.firstCorrect) || !Array.isArray(s.results) || !s.results.every(validResult)) return newPicnic()
    const expected = s.round + (s.phase === 'play' ? 0 : 1)
    if (s.results.length !== expected || (s.phase === 'complete' && s.round !== 1) || (s.phase !== 'play' && !checkPlaces(s.placements, s.round, s.visit || 0).correct)) return newPicnic()
    if ((s.attempts === 0) !== (s.firstCorrect === null) || (s.lastKey !== null && !/^[01]{6}$/.test(s.lastKey)) || (s.attempts > 0 && s.lastKey === null)) return newPicnic()
    if (s.phase === 'play' && s.firstCorrect === true) return newPicnic()
    let report = null
    if (s.report) {
      if (!Array.isArray(s.report.results) || s.report.results.length !== 2 || !s.report.results.every(validResult)) return newPicnic()
      report = picnicReport(s.report.results)
    }
    if (s.practice && !report) return newPicnic()
    return { ...newPicnic(), ...s, feedback: null, report: s.phase === 'complete' && !s.practice ? picnicReport(s.results) : report }
  } catch { return newPicnic() }
}
