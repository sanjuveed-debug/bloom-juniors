import test from 'node:test'
import assert from 'node:assert/strict'
import { juniorLevel, pickByLevel, generateFractionQuestions, generateWordProblems, pickNextJuniorModule } from '../src/ks2/juniorContent.js'
import { MORE_GRAMMAR, MORE_SCIENCE, MORE_PASSAGES, DEEP_QUESTIONS } from '../src/ks2/juniorQuestionBank.js'

const SEEDS = [1, 20261011, 987654321, 4242, 77]
const PLAYS = Array.from({ length: 12 }, (_, played) => played)
const value = text => { const [n, d] = String(text).split('/').map(Number); return n / d }
const near = (a, b) => Math.abs(a - b) < 1e-9

test('levels rise at the fourth and seventh play', () => {
  assert.deepEqual(PLAYS.map(juniorLevel), [1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3])
})

test('a session has the asked size, no repeats, and easier questions first', () => {
  const items = [1, 2, 3].flatMap(level => Array.from({ length: 14 }, (_, index) => ({ id: `${level}-${index}`, level })))
  for (const seed of SEEDS) for (const played of PLAYS) {
    const session = pickByLevel(items, { played, seed, size: 8 })
    assert.equal(session.length, 8)
    assert.equal(new Set(session.map(item => item.id)).size, 8)
    assert.deepEqual(session.map(item => item.level), [...session.map(item => item.level)].sort())
    const levels = new Set(session.map(item => item.level))
    if (played < 3) assert.deepEqual([...levels], [1])
    else if (played < 6) assert.deepEqual([...levels].sort(), [1, 2])
    else assert.deepEqual([...levels].sort(), [1, 2, 3])
  }
})

test('playing again straight away brings different questions', () => {
  const items = Array.from({ length: 20 }, (_, index) => ({ id: `a-${index}`, level: 1 }))
  for (const seed of SEEDS) {
    const first = pickByLevel(items, { played: 0, seed, size: 8 }).map(item => item.id)
    const second = pickByLevel(items, { played: 1, seed, size: 8 }).map(item => item.id)
    assert.equal(first.filter(id => second.includes(id)).length, 0)
  }
})

test('a short level hands its places to the level below, then to anything left', () => {
  const items = [{ id: 'hard', level: 3 }, { id: 'mid', level: 2 }, ...Array.from({ length: 10 }, (_, index) => ({ id: `e-${index}`, level: 1 }))]
  assert.equal(pickByLevel(items, { played: 8, seed: 5, size: 6 }).length, 6)
  assert.equal(pickByLevel([{ id: 'only', level: 1 }], { played: 0, seed: 5, size: 6 }).length, 1)
})

// ── Fractions: recompute every answer from the numbers in the question ──
function expectedFraction(question) {
  const q = question.q
  let m
  if (q === 'What fraction is shaded?') return { fraction: question.n / question.d }
  if ((m = q.match(/^What is (\d+)\/(\d+) of (\d+)\?$/))) return { number: (Number(m[1]) * Number(m[3])) / Number(m[2]) }
  if ((m = q.match(/^Which fraction equals (\d+)\/(\d+)\?$/))) return { fraction: Number(m[1]) / Number(m[2]), not: `${m[1]}/${m[2]}` }
  if ((m = q.match(/^Which is larger: (\d+\/\d+) or (\d+\/\d+)\?$/))) return { text: value(m[1]) > value(m[2]) ? m[1] : m[2] }
  if ((m = q.match(/^(\d+)\/(\d+) \+ (\d+)\/(\d+) = \?$/))) return { fraction: Number(m[1]) / Number(m[2]) + Number(m[3]) / Number(m[4]) }
  if ((m = q.match(/^(\d+)\/(\d+) − (\d+)\/(\d+) = \?$/))) return { fraction: Number(m[1]) / Number(m[2]) - Number(m[3]) / Number(m[4]) }
  if ((m = q.match(/^(\d+) and (\d+)\/(\d+) as an improper fraction\?$/))) return { fraction: Number(m[1]) + Number(m[2]) / Number(m[3]) }
  return null
}

test('every generated fraction question has the right answer and no second right answer', () => {
  let checked = 0
  for (const seed of SEEDS) for (const played of PLAYS) {
    const questions = generateFractionQuestions(seed, played)
    assert.ok(questions.length >= 20, 'plenty to choose from')
    assert.deepEqual([...new Set(questions.map(question => question.level))].sort(), [1, 2, 3])
    for (const question of questions) {
      const expected = expectedFraction(question)
      assert.ok(expected, `recognised: ${question.q}`)
      assert.equal(question.opts.length, 3, question.q)
      assert.equal(new Set(question.opts).size, 3, question.q)
      assert.equal(question.opts.filter(option => option === question.ans).length, 1, question.q)
      if (expected.number !== undefined) {
        assert.ok(Number.isInteger(expected.number), `${question.q} has a whole answer`)
        assert.equal(Number(question.ans), expected.number, question.q)
      }
      if (expected.text) assert.equal(question.ans, expected.text, question.q)
      if (expected.fraction !== undefined) {
        assert.ok(near(value(question.ans), expected.fraction), `${question.q} → ${question.ans}`)
        if (expected.not) assert.notEqual(question.ans, expected.not)
        for (const option of question.opts) {
          if (option !== question.ans && option.includes('/')) assert.ok(!near(value(option), expected.fraction), `${question.q}: ${option} is also right`)
        }
      }
      if (question.type === 'bar' || question.type === 'pie') assert.ok(question.n >= 1 && question.n < question.d, 'a proper fraction to draw')
      checked += 1
    }
  }
  assert.ok(checked > 1000)
})

test('a new play makes new fraction questions', () => {
  for (const seed of SEEDS) {
    const first = new Set(generateFractionQuestions(seed, 0).map(question => question.id))
    const second = generateFractionQuestions(seed, 1).map(question => question.id)
    assert.ok(second.filter(id => !first.has(id)).length >= 10)
  }
})

// ── Word problems: recompute the answer from the numbers in the wording ──
const pence = text => Math.round(Number(String(text).replace('£', '')) * 100)
function expectedProblem(problem) {
  const q = problem.q
  let m
  if ((m = q.match(/^(\d+) [\w ]+ are shared equally between (\d+) friends/))) return String(Number(m[1]) / Number(m[2]))
  if ((m = q.match(/^A rectangle is (\d+) cm long and (\d+) cm wide/))) return `${2 * (Number(m[1]) + Number(m[2]))} cm`
  if ((m = q.match(/multiply it by (\d+) and add (\d+)\. The answer is (\d+)/))) return String((Number(m[3]) - Number(m[2])) / Number(m[1]))
  if ((m = q.match(/scores (\d+), (\d+), (\d+) and (\d+) in four games/))) return String((Number(m[1]) + Number(m[2]) + Number(m[3]) + Number(m[4])) / 4)
  if ((m = q.match(/buys (\d+) [\w ]+ at (£\d+\.\d\d) each and a [\w ]+ for (£\d+\.\d\d)\./))) return `£${((Number(m[1]) * pence(m[2]) + pence(m[3])) / 100).toFixed(2)}`
  if ((m = q.match(/saves (£\d+\.\d\d) a week for (\d+) weeks, then spends (£\d+\.\d\d)/))) return `£${((pence(m[1]) * Number(m[2]) - pence(m[3])) / 100).toFixed(2)}`
  if ((m = q.match(/costs (£\d+\.\d\d) for each child\. (\d+) children go/))) return `£${((pence(m[1]) * Number(m[2])) / 100).toFixed(2)}`
  if ((m = q.match(/travels (\d+) (km|miles) in (\d+) hours/))) return `${Number(m[1]) / Number(m[3])} ${m[2]}`
  if ((m = q.match(/costs £(\d+)\. In a sale it is reduced by (\d+)%/))) return `£${Number(m[1]) * (1 - Number(m[2]) / 100)}`
  if ((m = q.match(/^(\d+) apples and (\d+) bananas cost (£\d+\.\d\d)\. Each banana costs (\d+)p/))) return `${(pence(m[3]) - Number(m[2]) * Number(m[4])) / Number(m[1])}p`
  if ((m = q.match(/ratio of swimmers to runners is (\d+):(\d+)\. There are (\d+) children/))) return String((Number(m[3]) / (Number(m[1]) + Number(m[2]))) * Number(m[2]))
  if ((m = q.match(/buys (\d+) sandwiches at (£\d+\.\d\d) each and (\d+) drinks? at (£\d+\.\d\d) each/))) return `£${((2000 - Number(m[1]) * pence(m[2]) - Number(m[3]) * pence(m[4])) / 100).toFixed(2)}`
  if ((m = q.match(/has (\d+) shells\. \w+ has twice as many as \w+\. \w+ has (\d+) fewer/))) return String(Number(m[1]) + 2 * Number(m[1]) + 2 * Number(m[1]) - Number(m[2]))
  if ((m = q.match(/^A book has (\d+) pages/))) { const rest = Number(m[1]) * 3 / 4; return String(rest - rest / 3) }
  if ((m = q.match(/starts at (\d+):(\d+) and lasts (\d+) hours? (\d+) minutes/))) {
    const total = Number(m[1]) * 60 + Number(m[2]) + Number(m[3]) * 60 + Number(m[4])
    return `${Math.floor(total / 60) % 12 || 12}:${String(total % 60).padStart(2, '0')}`
  }
  return null
}

test('every generated word problem has the right answer, four different choices and matching working', () => {
  const kinds = new Set()
  let checked = 0
  for (const seed of SEEDS) for (const played of PLAYS) {
    const problems = generateWordProblems(seed, played)
    assert.ok(problems.length >= 20, 'plenty to choose from')
    assert.deepEqual([...new Set(problems.map(problem => problem.level))].sort(), [1, 2, 3])
    for (const problem of problems) {
      const expected = expectedProblem(problem)
      assert.ok(expected !== null, `recognised: ${problem.q}`)
      assert.equal(problem.ans, expected, problem.q)
      assert.equal(problem.opts.length, 4, problem.q)
      assert.equal(new Set(problem.opts).size, 4, problem.q)
      assert.equal(problem.opts.filter(option => option === problem.ans).length, 1, problem.q)
      const text = problem.q + problem.hint + problem.working + problem.opts.join(' ')
      assert.ok(!/NaN|undefined|Infinity|£-|-\d/.test(text), `clean wording: ${text}`)
      const lastLine = problem.working.split('\n').pop()
      assert.ok(lastLine.includes(problem.ans.replace(/ (cm|km|miles)$/, '')), `working ends at the answer: ${lastLine} / ${problem.ans}`)
      kinds.add(problem.id.split(':')[1])
      checked += 1
    }
  }
  assert.equal(kinds.size, 15, 'all fifteen kinds of problem appear')
  assert.ok(checked > 1000)
})

// ── Authored bank ──
test('grammar: the highlighted word is the one named, and its job is a known one', () => {
  const types = ['noun', 'verb', 'adjective', 'adverb', 'conjunction', 'pronoun', 'preposition']
  for (const item of MORE_GRAMMAR) {
    assert.equal(item.sentence[item.target], item.word, item.sentence.join(' '))
    assert.ok(types.includes(item.type), item.type)
    if (item.level === 1) assert.ok(types.slice(0, 4).includes(item.type), 'level 1 keeps to the four basic word classes')
  }
  assert.equal(new Set(MORE_GRAMMAR.map(item => `${item.sentence.join(' ')}|${item.target}`)).size, MORE_GRAMMAR.length)
  for (const level of [1, 2, 3]) assert.ok(MORE_GRAMMAR.filter(item => item.level === level).length >= 12, `level ${level} has at least a dozen`)
})

test('science: nine more questions a topic, three at each level, each with one right answer', () => {
  assert.equal(Object.keys(MORE_SCIENCE).length, 5)
  const seen = new Set()
  for (const [topic, questions] of Object.entries(MORE_SCIENCE)) {
    assert.equal(questions.length, 9, topic)
    for (const level of [1, 2, 3]) assert.equal(questions.filter(question => question.level === level).length, 3, `${topic} level ${level}`)
    for (const question of questions) {
      assert.equal(question.opts.length, 3, question.q)
      assert.equal(new Set(question.opts).size, 3, question.q)
      assert.equal(question.opts.filter(option => option === question.ans).length, 1, question.q)
      assert.ok(question.fact.length > 20, `${question.q} explains itself`)
      assert.ok(!seen.has(question.q), `${question.q} appears once`)
      seen.add(question.q)
    }
  }
})

test('reading: six more passages, each with four questions and a deeper one', () => {
  assert.equal(MORE_PASSAGES.length, 6)
  assert.equal(new Set(MORE_PASSAGES.map(passage => passage.id)).size, 6)
  for (const passage of MORE_PASSAGES) {
    assert.match(passage.level, /^Year [345]$/)
    assert.ok(passage.text.split(/\s+/).length >= 110 && passage.text.split(/\s+/).length <= 220, `${passage.id} is a short read`)
    assert.equal(passage.questions.length, 4, passage.id)
    assert.deepEqual([...new Set(passage.questions.map(question => question.type))].sort(), ['inference', 'literal', 'vocabulary'], passage.id)
    for (const question of [...passage.questions, passage.deep]) {
      assert.equal(new Set(question.opts).size, 3, question.q)
      assert.equal(question.opts.filter(option => option === question.ans).length, 1, question.q)
    }
    assert.equal(passage.deep.type, 'deep')
    // A vocabulary question must ask about a word that is really in the passage.
    for (const question of passage.questions.filter(item => item.type === 'vocabulary')) {
      const word = question.q.match(/"([^"]+)"/)?.[1]
      assert.ok(word && passage.text.includes(word), `${passage.id}: "${word}" is in the text`)
    }
  }
  assert.deepEqual(Object.keys(DEEP_QUESTIONS).sort(), ['fox', 'space', 'volcano'])
})

test('the next activity is a different one, not done today, and the least done of those', () => {
  const ids = ['timestables', 'fractions', 'wordproblems', 'reading', 'grammar', 'science']
  const today = '2026-10-11'
  for (const current of ids) assert.notEqual(pickNextJuniorModule({}, current, today, ids), current)
  const progress = { fractions: { played: 9, lastPlayedDate: today }, wordproblems: { played: 5 }, reading: { played: 1 }, grammar: { played: 1, lastPlayedDate: today }, science: { played: 3 }, timestables: { played: 2 } }
  assert.equal(pickNextJuniorModule(progress, 'fractions', today, ids), 'reading')
  assert.equal(pickNextJuniorModule({}, 'games', today, ids), 'timestables')
  assert.equal(pickNextJuniorModule({}, 'fractions', today, ['fractions']), null)
})
