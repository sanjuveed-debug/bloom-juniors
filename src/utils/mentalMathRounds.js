import { mulberry32, seededShuffle } from './seededRandom.js'

// "How many altogether?" in Number World and the free /play/maths sample.
// Visit 0 is the original five sums. Every later visit is a new set: totals up
// to 7 at first, up to 10 from the fourth visit, and from the seventh larger
// second groups and near doubles (4 + 5), which need real thinking, not counting on by one.
export const ORIGINAL_MENTAL_ROUNDS = [
  { a: 2, b: 1 }, { a: 3, b: 2 }, { a: 4, b: 1 },
  { a: 5, b: 2 }, { a: 6, b: 3 },
]

export const mentalLevel = (visit = 0) => visit < 3 ? 1 : visit < 6 ? 2 : 3

function candidates(level) {
  const list = []
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) {
    const total = a + b
    if (level === 1 && (total > 7 || b > 3)) continue
    if (level === 2 && (total > 10 || total < 5 || b > 4)) continue
    if (level === 3 && (total > 10 || total < 6 || b < 3)) continue
    list.push({ a, b })
  }
  return list
}

export function mentalMathRounds(visit = 0) {
  const v = Math.max(0, Math.floor(Number(visit) || 0))
  if (v === 0) return ORIGINAL_MENTAL_ROUNDS
  const level = mentalLevel(v)
  const rng = mulberry32((v * 2654435761 + 97) >>> 0)
  const pool = seededShuffle(candidates(level), Math.floor(rng() * 2 ** 32))
  const picked = [], totals = new Map()
  for (const item of pool) {
    // No sum twice, and no total more than twice, so the answers differ.
    if (picked.some(p => p.a === item.a && p.b === item.b) || (totals.get(item.a + item.b) || 0) >= 2) continue
    picked.push(item)
    totals.set(item.a + item.b, (totals.get(item.a + item.b) || 0) + 1)
    if (picked.length === 5) break
  }
  // Gentlest first: smaller totals lead.
  return picked.sort((x, y) => (x.a + x.b) - (y.a + y.b))
}

// Three choices around the answer, in an order that changes, never below 1.
export function mentalChoices(answer, seed = 0) {
  const near = answer > 2 ? [answer - 1, answer + 1] : [answer + 1, answer + 2]
  return seededShuffle([answer, ...near], (seed * 31 + answer * 7 + 11) >>> 0)
}
