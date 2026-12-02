// Ages 4-6 replays: practice activities, Snacks, the Picnic, mental maths,
// Puzzle Quest and Shape World bring new content on later visits, the level
// badge appears from the 4th visit, and finish screens offer a different
// activity next. Local review profile (test-picnic-profile.html) and the free
// maths sample, dev server, external requests blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { practiceRounds } from '../src/utils/foundationPractice.js'
import { snacksReplayRounds } from '../src/utils/collectionReplays.js'
import { picnicRoundsFor } from '../src/utils/picnicAdventure.js'
import { mentalMathRounds } from '../src/utils/mentalMathRounds.js'

const origin = process.argv[2] || 'http://127.0.0.1:5173'
await mkdir('tmp', { recursive: true })
const browser = await chromium.launch({ headless: true })
const results = []
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.hostname === '127.0.0.1' && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  const openWith = async progress => {
    // Seed storage from a static page so no running app can write over it.
    await page.goto(origin + '/robots.txt')
    await page.evaluate(value => { localStorage.clear(); localStorage.setItem('yaagvi_progress_v1', JSON.stringify(value)) }, progress)
    await page.goto(origin + '/test-picnic-profile.html')
    await expect(page.getByRole('heading', { name: /Hello, Review child/ })).toBeVisible({ timeout: 30000 })
  }
  const explore = async name => {
    await page.getByRole('navigation', { name: 'Child navigation' }).getByRole('button', { name: 'Explore' }).click()
    await page.locator('.child-library').getByRole('button', { name: new RegExp(name) }).first().click()
  }
  const check = (name, ok) => { results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`); assert.ok(ok, name) }

  // 1. Build a word, 4th visit: new words, the badge, two extra letters.
  const words = practiceRounds('word-builder', 3)
  await openWith({ foundationPractice: { 'word-builder': { phase: 'intro', results: [], visit: 3, updatedAt: 5 } } })
  await explore('Build a word')
  await expect(page.getByTestId('practice-level')).toHaveText('⭐⭐ New challenge')
  await page.getByRole('button', { name: "Let's begin" }).click()
  await expect(page.getByText(words[0].clue, { exact: true })).toBeVisible()
  for (const letter of words[0].answer) await page.locator('.practice-letters').getByRole('button', { name: letter, exact: true }).click()
  await page.getByRole('button', { name: 'Check my word' }).click()
  await expect(page.getByRole('status')).toContainText(`${words[0].answer}:`)
  await page.screenshot({ path: 'tmp/early-word-builder-visit4.png', fullPage: true })
  check(`word builder visit 4 builds "${words[0].answer}" with ${words[0].letters.length} letters`, words[0].letters.length >= words[0].answer.length + 2)

  // 2. Read and notice, 3rd visit: a different story than the seed.
  await openWith({ foundationPractice: { 'reading-practice': { phase: 'try', results: [], visit: 2, updatedAt: 5 } } })
  await explore('Read and notice')
  await expect(page.getByRole('heading', { name: 'The hungry cat' })).toBeVisible()
  await expect(page.getByRole('heading', { name: practiceRounds('reading-practice', 2)[0].prompt })).toBeVisible()
  check('reading visit 3 shows a new story', true)

  // 3. A finished practice offers a different activity next.
  const bonds = practiceRounds('number-bonds', 0)
  await openWith({ foundationPractice: { 'number-bonds': { phase: 'complete', results: bonds.map(r => ({ id: r.id, firstTry: true, helped: false })), visit: 0, updatedAt: 5, report: { at: 5, results: bonds.map(r => ({ id: r.id, firstTry: true, helped: false })) } } } })
  await explore('Make five and ten')
  const nextButton = page.getByRole('button', { name: /^Next: / })
  await expect(nextButton).toBeVisible()
  const label = await nextButton.innerText()
  check(`finished practice offers "${label}"`, !/five and ten/i.test(label))
  await page.getByRole('button', { name: 'Play again' }).click()
  await page.getByRole('button', { name: "Let's begin" }).click()
  const replay = practiceRounds('number-bonds', 1)[0]
  await expect(page.getByRole('heading', { name: `${replay.part} + ? = ${replay.whole}` })).toBeVisible()
  check(`number bonds replay starts with ${replay.part} + ? = ${replay.whole}`, true)

  // 4. Share the Snacks, 7th visit: two or three each.
  const snacks = snacksReplayRounds(6)
  await openWith({ collectionAdventures: { snacks: { state: { version: 1, id: 'snacks', round: 0, phase: 'play', counts: snacks[0].targets.map(() => 0), attempts: 0, helped: false, lastKey: null, results: [], report: null, practice: false, feedback: null, visit: 6 }, updatedAt: 5, completedAt: 0 } } })
  await explore('Share the Snacks')
  await expect(page.getByText(snacks[0].instruction)).toBeVisible()
  check('snacks visit 7 shows a two-each round', snacks[0].targets[0] === 2)

  // 5. The Picnic, 2nd visit: friends in new seats.
  const picnic = picnicRoundsFor(1)
  await openWith({ picnic: { state: { version: 1, round: 0, phase: 'play', placements: [false, false, false, false, false, false], attempts: 0, helped: false, firstCorrect: null, lastKey: null, feedback: null, results: [], report: null, practice: false, visit: 1 }, updatedAt: 5, completedAt: 0 } })
  await explore('The Picnic')
  await expect(page.getByText(picnic[0].prompt).first()).toBeVisible()
  check('picnic visit 2 shows the new seating prompt', true)

  // 6. Puzzle Quest after level 12: a new maze, not level 12 again.
  await openWith({ logic: { score: 0, level: 1, played: 0, maxLevel: 12 } })
  await explore('Puzzle Quest')
  await expect(page.getByText(/Level 13: /)).toBeVisible({ timeout: 15000 })
  check('puzzle quest continues to level 13', true)

  // 7. Shape World, 7th quiz: ten mixed questions.
  await openWith({ shapes: { score: 0, level: 1, played: 0, correct: 0, quizPlayed: 6 } })
  await explore('Shape World')
  await expect(page.getByText('Answer 10 questions')).toBeVisible({ timeout: 15000 })
  check('shape quiz has 10 questions at level 3', true)

  // 8. The free mental maths sample, 5th play: new sums and the badge.
  const sums = mentalMathRounds(4)
  await page.goto(origin + '/robots.txt')
  await page.evaluate(() => localStorage.setItem('bloom_guest_maths_v1', JSON.stringify({ started: true, complete: false, plays: 4 })))
  await page.goto(origin + '/play/maths')
  await expect(page.getByTestId('maths-level')).toHaveText('⭐⭐ New challenge', { timeout: 30000 })
  await expect(page.getByText(`${sums[0].a} + ${sums[0].b} = ?`)).toBeVisible()
  await page.getByRole('button', { name: 'Hide the dots' }).click()
  const choices = await page.locator('[aria-label="Choose an answer"] button').allInnerTexts()
  check(`maths visit 5 starts ${sums[0].a} + ${sums[0].b}; choices ${choices.join('/')}`, choices.includes(String(sums[0].a + sums[0].b)))

  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no horizontal overflow')
  assert.deepEqual(errors, [])
  console.log(results.join('\n'))
  console.log('PASS: ages 4-6 replays and next activity in the browser; synthetic local profile, external requests blocked.')
} catch (error) {
  console.log(results.join('\n'))
  throw error
} finally { await browser.close() }
