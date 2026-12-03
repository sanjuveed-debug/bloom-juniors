// Shared session rules and generated maths for the 7-9 (Super Kids) modules.
//
// Why this file exists: each module drew from a small fixed list, so a child
// had seen every question within a few plays. Three things now change a replay:
//   1. More to draw from. Fractions and word problems are generated from
//      numbers, so they do not run out; grammar, science and reading have
//      larger lists (see juniorQuestionBank.js).
//   2. Replays change in kind. Plays 1-3 are level 1. From the fourth play
//      half the session is level 2, and from the seventh a third is level 3.
//   3. The app offers a different activity next (pickNextJuniorModule).
//
// Plain data and pure functions only, so it can be unit tested without React.
import { mulberry32, seededShuffle } from '../utils/seededRandom.js'
import { pickFreshQuestions } from '../utils/learningHistory.js'

export const juniorLevel = (played = 0) => (played < 3 ? 1 : played < 6 ? 2 : 3)

// How a session of `size` is shared between levels, hardest first.
function plan(level, size) {
  if (level === 1) return [[1, size]]
  if (level === 2) return [[2, Math.ceil(size / 2)], [1, Math.floor(size / 2)]]
  const third = Math.ceil(size / 3)
  return [[3, third], [2, third], [1, size - 2 * third]]
}

// Picks a session from items tagged with `level` (1 when missing). Each play
// starts further into the shuffled list for the day, so two plays in a row
// bring different questions. If a level runs short, the places go to the
// level below, and then to whatever is left. Easier questions come first.
export function pickByLevel(items, { played = 0, seed = 0, size = 8, keyOf = item => item.id || item.q, history = {}, moduleId } = {}) {
  const level = juniorLevel(played)
  const chosen = new Map()
  let carry = 0
  for (const [wanted, share] of plan(level, size)) {
    const pool = seededShuffle(items.filter(item => (item.level || 1) === wanted), (seed + wanted * 101) >>> 0)
    const need = share + carry
    carry = need
    if (!pool.length) continue
    const start = (played * need) % pool.length
    const fresh=Object.keys(history).length?pickFreshQuestions(pool,{history,moduleId,size:pool.length,keyOf,seed}):null
    for (let step = 0; step < pool.length && carry > 0; step++) {
      const item = fresh?fresh[step]:pool[(start + step) % pool.length]
      if (chosen.has(keyOf(item))) continue
      chosen.set(keyOf(item), item)
      carry -= 1
    }
  }
  if (carry > 0) {
    for (const item of seededShuffle(items.filter(entry => (entry.level || 1) <= level), (seed + played * 17 + 3) >>> 0)) {
      if (carry <= 0) break
      if (chosen.has(keyOf(item))) continue
      chosen.set(keyOf(item), item)
      carry -= 1
    }
  }
  return [...chosen.values()].sort((a, b) => (a.level || 1) - (b.level || 1))
}

// ── Small helpers for the generators ────────────────────────────────────────
function dice(seed) {
  const random = mulberry32(seed >>> 0)
  const int = (low, high) => low + Math.floor(random() * (high - low + 1))
  const pick = list => list[Math.floor(random() * list.length)]
  return { int, pick }
}
// Answer plus the first distinct wrong answers, in a seeded order.
function choices(answer, wrong, count, seed) {
  const distinct = [...new Set(wrong.map(String))].filter(value => value !== String(answer)).slice(0, count - 1)
  return seededShuffle([String(answer), ...distinct], (seed + 29) >>> 0)
}
const value = text => { const [n, d] = String(text).split('/').map(Number); return d ? n / d : NaN }
const sameValue = (a, b) => Math.abs(value(a) - value(b)) < 1e-9

// ── Fractions ───────────────────────────────────────────────────────────────
// Every question is built from its numbers, so the answer is computed, not typed.
function fractionQuestion(kind, seed) {
  const { int, pick } = dice(seed)
  const make = (level, type, q, answer, wrong, extra = {}) => {
    // A wrong choice must never be another way of writing the right answer.
    const safe = wrong.filter(option => !String(option).includes('/') || !String(answer).includes('/') || !sameValue(option, answer))
    return { id: `gen:${kind}:${q}:${answer}`, level, type, q, n: 0, d: 0, ...extra, opts: choices(answer, safe, 3, seed), ans: String(answer) }
  }
  switch (kind) {
    case 'shaded': {
      const d = pick([2, 3, 4, 5, 6, 8]); const n = int(1, d - 1)
      return make(1, pick(['bar', 'pie']), 'What fraction is shaded?', `${n}/${d}`,
        [`${d - n}/${d}`, `${n}/${d + 1}`, `${n + 1}/${d + 1}`, `${n}/${d + 2}`], { n, d })
    }
    case 'unit-of': {
      const d = pick([2, 3, 4, 5, 10]); const k = int(2, 9)
      return make(1, 'calc', `What is 1/${d} of ${d * k}?`, k, [k + 1, k - 1 || k + 3, k + 2, d])
    }
    case 'part-of': {
      const d = pick([3, 4, 5, 8, 10]); const n = int(2, d - 1); const k = int(2, 8)
      return make(2, 'calc', `What is ${n}/${d} of ${d * k}?`, n * k, [k, n * k + k, n * k - k || n * k + 2 * k, d * k - n * k])
    }
    case 'equal': {
      const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]); const m = int(2, 4)
      return make(2, 'equiv', `Which fraction equals ${a}/${b}?`, `${a * m}/${b * m}`,
        [`${a + m}/${b + m}`, `${a * m}/${b * m + 1}`, `${a * m + 1}/${b * m}`, `${a * (m + 1)}/${b * m}`])
    }
    case 'bigger-same': {
      const d = pick([5, 6, 8, 10, 12]); const a = int(1, d - 2); const b = int(a + 1, d - 1)
      return make(2, 'equiv', `Which is larger: ${a}/${d} or ${b}/${d}?`, `${b}/${d}`, [`${a}/${d}`, 'Equal'])
    }
    case 'add': {
      const d = pick([5, 6, 7, 8, 9, 10]); const a = int(1, d - 2); const b = int(1, d - 1 - a)
      return make(3, 'equiv', `${a}/${d} + ${b}/${d} = ?`, `${a + b}/${d}`, [`${a + b}/${2 * d}`, `${a + b + 1}/${d}`, `${a * b + 1}/${d}`])
    }
    case 'subtract': {
      const d = pick([5, 6, 7, 8, 9, 10]); const a = int(2, d - 1); const b = int(1, a - 1)
      return make(3, 'equiv', `${a}/${d} − ${b}/${d} = ?`, `${a - b}/${d}`, [`${a + b}/${d}`, `${a - b}/${2 * d}`, `${a - b + 1}/${d}`])
    }
    case 'improper': {
      const d = pick([2, 3, 4, 5]); const n = int(1, d - 1); const w = int(1, 3)
      return make(3, 'equiv', `${w} and ${n}/${d} as an improper fraction?`, `${w * d + n}/${d}`, [`${w + n}/${d}`, `${w * d + n}/${d + 1}`, `${w * d}/${d}`])
    }
    case 'bigger-unit': {
      const a = pick([2, 3, 4]); const b = pick([5, 6, 8, 10])
      return make(3, 'equiv', `Which is larger: 1/${a} or 1/${b}?`, `1/${a}`, [`1/${b}`, 'Equal'])
    }
    default: return null
  }
}
const FRACTION_KINDS = ['shaded', 'shaded', 'unit-of', 'unit-of', 'part-of', 'equal', 'bigger-same', 'add', 'subtract', 'improper', 'bigger-unit']
// A fresh set each play: several of every kind, from numbers chosen for that play.
export function generateFractionQuestions(seed = 0, played = 0) {
  const made = new Map()
  for (let round = 0; round < 6; round++) {
    FRACTION_KINDS.forEach((kind, index) => {
      const question = fractionQuestion(kind, (seed + played * 7919 + round * 613 + index * 97) >>> 0)
      if (question && !made.has(question.id)) made.set(question.id, question)
    })
  }
  return [...made.values()]
}

// ── Word problems ───────────────────────────────────────────────────────────
const NAMES = ['Aisha', 'Ben', 'Zara', 'Omar', 'Maya', 'Leo', 'Priya', 'Sam', 'Noor', 'Dev', 'Ella', 'Yusuf']
const pounds = pence => `£${(pence / 100).toFixed(2)}`
const clock = minutes => { const h = Math.floor(minutes / 60) % 12 || 12; const m = minutes % 60; return `${h}:${String(m).padStart(2, '0')}` }

function wordProblem(kind, seed) {
  const { int, pick } = dice(seed)
  const name = pick(NAMES)
  const make = (level, q, hint, answer, wrong, working) => ({ id: `gen:${kind}:${q}`, level, q, hint, opts: choices(answer, wrong, 4, seed), ans: String(answer), working })
  switch (kind) {
    case 'shopping': {
      const n = int(2, 5); const price = pick([150, 250, 320, 450, 275]); const extra = pick([80, 120, 195, 240])
      const [item, other] = pick([['comics', 'pencil'], ['notebooks', 'rubber'], ['paint pots', 'brush'], ['toy cars', 'sticker sheet']])
      const first = n * price; const total = first + extra
      return make(1, `${name} buys ${n} ${item} at ${pounds(price)} each and a ${other} for ${pounds(extra)}. How much is that altogether?`,
        `First: ${n} × ${pounds(price)} = ?\nThen add the ${other}.`, pounds(total),
        [pounds(first), pounds(total + 100), pounds(price + extra), pounds(total - 50)],
        `${n} × ${pounds(price)} = ${pounds(first)}\n${pounds(first)} + ${pounds(extra)} = ${pounds(total)}`)
    }
    case 'saving': {
      const weekly = pick([250, 340, 425, 560]); const weeks = int(4, 9); const saved = weekly * weeks
      const spent = Math.floor((saved * pick([3, 4, 5])) / 1000) * 100 || 200
      return make(1, `${name} saves ${pounds(weekly)} a week for ${weeks} weeks, then spends ${pounds(spent)}. How much is left?`,
        `First: ${weeks} × ${pounds(weekly)} = ?\nThen subtract ${pounds(spent)}.`, pounds(saved - spent),
        [pounds(saved), pounds(saved + spent), pounds(saved - spent + 100), pounds(saved - spent - 100)],
        `${weeks} × ${pounds(weekly)} = ${pounds(saved)}\n${pounds(saved)} − ${pounds(spent)} = ${pounds(saved - spent)}`)
    }
    case 'share': {
      const each = int(6, 14); const friends = int(3, 8); const total = each * friends
      const thing = pick(['stickers', 'marbles', 'grapes', 'trading cards'])
      return make(1, `${total} ${thing} are shared equally between ${friends} friends. How many does each friend get?`,
        `Sharing equally means dividing.\n${total} ÷ ${friends} = ?`, each, [each + 1, each - 1, each + friends, total - friends],
        `${total} ÷ ${friends} = ${each}`)
    }
    case 'perimeter': {
      const length = int(8, 18); const width = int(3, length - 2); const answer = 2 * (length + width)
      return make(1, `A rectangle is ${length} cm long and ${width} cm wide. What is its perimeter?`,
        `Perimeter = all the way round.\n2 × (${length} + ${width}) = ?`, `${answer} cm`,
        [`${length + width} cm`, `${length * width} cm`, `${answer + 2} cm`, `${answer - 4} cm`],
        `${length} + ${width} = ${length + width}\n2 × ${length + width} = ${answer} cm`)
    }
    case 'film': {
      const start = pick([14 * 60 + 15, 15 * 60 + 40, 10 * 60 + 25, 16 * 60 + 5]); const long = pick([85, 95, 100, 110, 125])
      const hours = Math.floor(long / 60); const mins = long % 60; const end = start + long
      return make(1, `A film starts at ${clock(start)} and lasts ${hours} hour${hours > 1 ? 's' : ''} ${mins} minutes. What time does it end?`,
        `Add the hours first, then the minutes.\nWatch for going past the hour.`, clock(end),
        [clock(end + 60), clock(end - 60), clock(end + 10), clock(start + mins)],
        `${clock(start)} + ${hours} hour${hours > 1 ? 's' : ''} = ${clock(start + hours * 60)}\n${clock(start + hours * 60)} + ${mins} minutes = ${clock(end)}`)
    }
    case 'trip': {
      const each = pick([650, 850, 1250, 1450]); const children = int(12, 30)
      return make(2, `A school trip costs ${pounds(each)} for each child. ${children} children go. What is the total cost?`,
        `Multiply: ${children} × ${pounds(each)}\nSplit it into pounds and pence if that helps.`, pounds(each * children),
        [pounds(each * (children + 1)), pounds(each * (children - 1)), pounds(each * children + 1000), pounds(each + children * 100)],
        `${children} × ${pounds(each)} = ${pounds(each * children)}`)
    }
    case 'speed': {
      const speed = pick([30, 40, 45, 50, 60]); const hours = int(2, 5); const far = speed * hours; const unit = pick(['km', 'miles'])
      return make(2, `A coach travels ${far} ${unit} in ${hours} hours at a steady speed. How far does it go each hour?`,
        `Speed = distance ÷ time\n${far} ÷ ${hours} = ?`, `${speed} ${unit}`,
        [`${speed + 5} ${unit}`, `${speed - 5} ${unit}`, `${far - hours} ${unit}`, `${speed + 10} ${unit}`],
        `${far} ÷ ${hours} = ${speed} ${unit} each hour`)
    }
    case 'sale': {
      const [percent, parts] = pick([[10, 10], [20, 5], [25, 4], [50, 2]]); const price = parts * pick([4, 6, 8, 12, 15]); const off = price / parts
      return make(2, `A coat costs £${price}. In a sale it is reduced by ${percent}%. What is the sale price?`,
        `${percent}% is the same as 1/${parts}.\nFind that much of £${price}, then take it away.`, `£${price - off}`,
        [`£${off}`, `£${price + off}`, `£${price - percent > 0 ? price - percent : price - off - 1}`, `£${price - off + 2}`],
        `${percent}% of £${price} = £${price} ÷ ${parts} = £${off}\n£${price} − £${off} = £${price - off}`)
    }
    case 'two-prices': {
      const apples = int(2, 5); const bananas = int(2, 4); const banana = pick([20, 30, 40]); const apple = pick([35, 45, 50, 60])
      const total = apples * apple + bananas * banana
      return make(2, `${apples} apples and ${bananas} bananas cost ${pounds(total)}. Each banana costs ${banana}p. How much is one apple?`,
        `Bananas first: ${bananas} × ${banana}p\nTake that away, then share between ${apples} apples.`, `${apple}p`,
        [`${apple + 5}p`, `${apple - 5}p`, `${banana}p`, `${apple + 10}p`],
        `${bananas} × ${banana}p = ${pounds(bananas * banana)}\n${pounds(total)} − ${pounds(bananas * banana)} = ${pounds(apples * apple)}\n${pounds(apples * apple)} ÷ ${apples} = ${apple}p`)
    }
    case 'ratio': {
      const [a, b] = pick([[3, 2], [2, 1], [4, 3], [5, 3], [3, 1]]); const part = int(3, 8); const total = (a + b) * part
      return make(2, `In a club the ratio of swimmers to runners is ${a}:${b}. There are ${total} children. How many are runners?`,
        `Parts altogether: ${a} + ${b}\nFind one part, then ${b} parts.`, b * part, [a * part, part, total - part, b * part + part],
        `${a} + ${b} = ${a + b} parts\n${total} ÷ ${a + b} = ${part} in each part\n${b} × ${part} = ${b * part} runners`)
    }
    case 'change': {
      const n = int(2, 4); const price = pick([175, 220, 260, 315]); const m = int(1, 3); const other = pick([95, 140, 185]); const note = 2000
      const spent = n * price + m * other
      return make(3, `${name} buys ${n} sandwiches at ${pounds(price)} each and ${m} drink${m > 1 ? 's' : ''} at ${pounds(other)} each. ${name} pays with a £20 note. How much change is there?`,
        `Work out each cost, add them, then take the total from £20.`, pounds(note - spent),
        [pounds(spent), pounds(note - n * price), pounds(note - spent + 100), pounds(note - spent - 50)],
        `${n} × ${pounds(price)} = ${pounds(n * price)}\n${m} × ${pounds(other)} = ${pounds(m * other)}\nTotal ${pounds(spent)}\n£20.00 − ${pounds(spent)} = ${pounds(note - spent)}`)
    }
    case 'mean': {
      const mean = int(6, 14); const a = mean - int(1, 4); const b = mean + int(1, 4); const c = mean - int(0, 3); const d = 4 * mean - a - b - c
      return make(3, `${name} scores ${a}, ${b}, ${c} and ${d} in four games. What is the mean (average) score?`,
        `Add all four scores.\nThen divide by 4.`, mean, [mean + 1, mean - 1, a + b + c + d, Math.max(a, b, c, d)],
        `${a} + ${b} + ${c} + ${d} = ${4 * mean}\n${4 * mean} ÷ 4 = ${mean}`)
    }
    case 'chain': {
      const first = int(6, 15); const fewer = int(2, 5); const second = 2 * first; const third = second - fewer
      const [one, two, three] = seededShuffle(NAMES, seed).slice(0, 3)
      return make(3, `${one} has ${first} shells. ${two} has twice as many as ${one}. ${three} has ${fewer} fewer than ${two}. How many shells do they have altogether?`,
        `Find each person's shells one at a time.\nThen add all three.`, first + second + third,
        [second + third, first + second, first + second + third + fewer, first + second + third - first],
        `${two}: 2 × ${first} = ${second}\n${three}: ${second} − ${fewer} = ${third}\n${first} + ${second} + ${third} = ${first + second + third}`)
    }
    case 'book': {
      const pages = pick([120, 240, 360]); const monday = pages / 4; const rest = pages - monday; const tuesday = rest / 3; const left = rest - tuesday
      return make(3, `A book has ${pages} pages. ${name} reads 1/4 of it on Monday, then 1/3 of what is left on Tuesday. How many pages are still to read?`,
        `Monday: 1/4 of ${pages}.\nTuesday is 1/3 of the pages left after Monday, not of the whole book.`, left,
        [pages - monday - pages / 3, rest, tuesday, left + monday],
        `Monday: ${pages} ÷ 4 = ${monday}, leaving ${rest}\nTuesday: ${rest} ÷ 3 = ${tuesday}\n${rest} − ${tuesday} = ${left} pages`)
    }
    case 'mystery': {
      const number = int(4, 12); const times = pick([3, 4, 5, 6]); const plus = int(3, 9); const result = number * times + plus
      return make(3, `I think of a number, multiply it by ${times} and add ${plus}. The answer is ${result}. What was my number?`,
        `Work backwards.\nUndo the adding first, then undo the multiplying.`, number,
        [number + 1, result - plus, number - 1, Math.round(result / times) === number ? number + 2 : Math.round(result / times)],
        `${result} − ${plus} = ${result - plus}\n${result - plus} ÷ ${times} = ${number}`)
    }
    default: return null
  }
}
const PROBLEM_KINDS = ['shopping', 'saving', 'share', 'perimeter', 'film', 'trip', 'speed', 'sale', 'two-prices', 'ratio', 'change', 'mean', 'chain', 'book', 'mystery']
export function generateWordProblems(seed = 0, played = 0) {
  const made = new Map()
  for (let round = 0; round < 3; round++) {
    PROBLEM_KINDS.forEach((kind, index) => {
      const problem = wordProblem(kind, (seed + played * 7919 + round * 613 + index * 97) >>> 0)
      // Four different choices are needed; a set that collapsed is simply skipped.
      if (problem && problem.opts.length === 4 && !made.has(problem.id)) made.set(problem.id, problem)
    })
  }
  return [...made.values()]
}

// ── What to do next ─────────────────────────────────────────────────────────
// After an activity, offer a different one: first one not done today, and of
// those the one done least. Ties follow the usual order after the current one.
export function pickNextJuniorModule(progress = {}, currentId, today, available = []) {
  const others = available.filter(id => id !== currentId)
  if (!others.length) return null
  const start = available.indexOf(currentId)
  const ordered = start < 0 ? others : available.map((_, step) => available[(start + 1 + step) % available.length]).filter(id => id !== currentId)
  const doneToday = id => Boolean(today) && progress[id]?.lastPlayedDate === today
  const plays = id => Number(progress[id]?.played) || 0
  const fresh = ordered.filter(id => !doneToday(id))
  const pool = fresh.length ? fresh : ordered
  return pool.reduce((best, id) => (plays(id) < plays(best) ? id : best), pool[0])
}
