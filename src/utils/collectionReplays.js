import { mulberry32 } from './seededRandom.js'

// New rounds for "Pack the Basket" and "Share the Snacks" each time a child
// replays them (visit 1, 2, ...). Visit 0 is the original lesson in
// COLLECTION_ADVENTURES. Like the other age groups, the 4th play (visit 3)
// steps up and the 7th (visit 6) steps up again. Rounds depend only on the
// visit, so a half-finished replay rebuilds the same rounds after a reload.

const FRIENDS = ['Pip', 'Wren', 'Momo', 'Bo']
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const word = n => WORDS[n] || String(n)
const plural = (name, n) => n === 1 ? name : `${name}s`
const listNames = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
export const replayLevel = visit => visit < 3 ? 1 : visit < 6 ? 2 : 3

const rngFor = (id, visit) => mulberry32((visit * 2654435761 + (id === 'basket' ? 17 : 29)) >>> 0)
const between = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1))

// ── Pack the Basket: match a picture list (apples, pears; up to 8 in the pantry)
function basketRound(a, p, title, instruction) {
  return { title, instruction, labels: ['apples', 'pears'], targets: [a, p], total: 8 }
}
const packText = (a, p) => a === 0 ? `Pack ${word(p)} ${plural('pear', p)}. No apples this time!`
  : p === 0 ? `Pack ${word(a)} ${plural('apple', a)}. No pears this time!`
  : `Pack ${word(a)} ${plural('apple', a)} and ${word(p)} ${plural('pear', p)}.`

export function basketReplayRounds(visit) {
  const rng = rngFor('basket', visit)
  const level = replayLevel(visit)
  const pair = (max, sum) => {
    for (;;) { const a = between(rng, 1, max), p = between(rng, 1, max); if (a + p <= sum) return [a, p] }
  }
  if (level === 1) {
    const [a1, p1] = pair(3, 6)
    let a2, p2
    do { [a2, p2] = pair(3, 6) } while (a2 === a1 && p2 === p1)
    return [basketRound(a1, p1, 'A new picnic list', packText(a1, p1)), basketRound(a2, p2, 'Another picnic list', packText(a2, p2))]
  }
  if (level === 2) {
    const [a1, p1] = pair(4, 7)
    const only = between(rng, 2, 5)
    const zeroApples = rng() < 0.5
    const [a2, p2] = zeroApples ? [0, only] : [only, 0]
    return [basketRound(a1, p1, 'A longer list', packText(a1, p1)), basketRound(a2, p2, zeroApples ? 'Only pears today' : 'Only apples today', packText(a2, p2))]
  }
  // Level 3 adds "one more than": the child works out a number before packing it.
  const [a1, p1] = pair(5, 8)
  const base = between(rng, 1, 3)
  const morePears = rng() < 0.5
  const [a2, p2] = morePears ? [base, base + 1] : [base + 1, base]
  const [a3, p3] = rng() < 0.5 ? [0, between(rng, 3, 6)] : [between(rng, 3, 6), 0]
  return [
    basketRound(a1, p1, 'A big picnic list', packText(a1, p1)),
    basketRound(a2, p2, 'A tricky list', morePears
      ? `Pack ${word(base)} ${plural('apple', base)}, and one more pear than apples.`
      : `Pack ${word(base)} ${plural('pear', base)}, and one more apple than pears.`),
    basketRound(a3, p3, a3 === 0 ? 'Only pears today' : 'Only apples today', packText(a3, p3)),
  ]
}

// ── Share the Snacks: the same amount for each friend, and notice what is left
function snacksRound(visit, index, friends, each, left, title) {
  const offset = (visit + index) % FRIENDS.length
  const labels = Array.from({ length: friends }, (_, i) => FRIENDS[(offset + i) % FRIENDS.length])
  const total = friends * each + left
  const leftText = left === 0 ? 'Will any be left over?' : `Leave the extra ${left === 1 ? 'apple' : `${word(left)} apples`} in the basket.`
  return {
    title, labels, targets: labels.map(() => each), total,
    instruction: `We have ${word(total)} ${plural('apple', total)}. Give ${listNames(labels)} ${word(each)} each. ${leftText}`,
  }
}

export function snacksReplayRounds(visit) {
  const rng = rngFor('snacks', visit)
  const level = replayLevel(visit)
  if (level === 1) return [
    snacksRound(visit, 0, between(rng, 2, 3), 1, between(rng, 1, 2), 'One for each friend'),
    snacksRound(visit, 1, 4, 1, between(rng, 1, 2), 'Everyone is here'),
  ]
  if (level === 2) return [
    snacksRound(visit, 0, between(rng, 3, 4), 1, between(rng, 1, 3), 'One for each friend'),
    snacksRound(visit, 1, between(rng, 2, 3), 2, 1, 'Two for each friend'),
  ]
  return [
    snacksRound(visit, 0, between(rng, 3, 4), 2, between(rng, 1, 2), 'Two for each friend'),
    snacksRound(visit, 1, 2, 3, between(rng, 0, 1), 'Three for each friend'),
    snacksRound(visit, 2, 4, 2, 0, 'A big picnic'),
  ]
}

export function collectionReplayRounds(id, visit) {
  if (!Number.isInteger(visit) || visit < 1) return null
  if (id === 'basket') return basketReplayRounds(visit)
  if (id === 'snacks') return snacksReplayRounds(visit)
  return null
}
