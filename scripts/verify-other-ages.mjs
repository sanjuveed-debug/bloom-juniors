// Browser check for the 3-4 (Tiny Stars) and 7-9 (Super Kids) work of 11 October 2026:
// the bug fixes, and the 3-4 games that now change from play to play.
// Runs against the isolated fixture pages, so no account or production data is used.
// usage: node scripts/live-review-server.mjs   (in another terminal)
//        node scripts/verify-other-ages.mjs [origin]   (default http://127.0.0.1:5174)
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'

const origin = process.argv[2] || 'http://127.0.0.1:5174'
const browser = await chromium.launch({ headless: true })
const passed = []
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => { const target = new URL(route.request().url()); return target.origin !== origin || target.pathname.startsWith('/api/') ? route.abort() : route.continue() })
  const fits = async label => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Horizontal overflow: ${label}`)
  const result = async () => JSON.parse(await page.locator('aside[aria-label="Local review result"] pre').innerText())
  const correct = () => page.locator('[data-companion-answer="correct"]').first()

  // ── 3-4: all seven games, on a first play, a fourth play and an eighth play.
  // Later plays must be longer, show the "new challenge" badge and still be playable without reading.
  for (const moduleId of ['colours', 'shapes', 'numbers', 'animals', 'fruits', 'bodyparts', 'alphabet']) {
    for (const [played, total] of [[0, 4], [4, 6], [7, 8]]) {
      const last = played === 7
      await page.goto(`${origin}/test-toddler-games.html?module=${moduleId}&played=${played}${last ? '&finish=1' : ''}`)
      await page.getByRole('button', { name: /Play!/ }).click()
      const cards = page.locator('main [data-companion-answer]')
      const counter = step => page.locator('header + main span').filter({ hasText: new RegExp(`^${step}/${total}$`) })
      await expect(page.getByTestId('tiny-level')).toHaveCount(played === 0 ? 0 : 1)
      const prompts = new Set()
      for (let question = 0; question < total; question++) {
        await expect(counter(question + 1)).toBeVisible({ timeout: 9000 })
        await expect(cards).toHaveCount(3)
        prompts.add(await page.locator('main section h2').innerText())
        // Every card shows something a non-reader can use: a picture, a colour, a shape, a number or a letter.
        const shown = await cards.evaluateAll(nodes => nodes.map(node => ({
          picture: node.querySelector('[aria-hidden="true"]')?.textContent || '',
          swatch: Boolean(node.querySelector('span[style*="background"]')),
          text: node.textContent.trim(),
        })))
        assert.ok(shown.every(card => card.picture || card.swatch || card.text), `${moduleId} play ${played}: empty card ${JSON.stringify(shown)}`)
        const pictures = shown.map(card => card.picture).filter(Boolean)
        if (pictures.length === 3) {
          assert.equal(new Set(pictures).size, 3, `${moduleId} play ${played}: three different pictures`)
          const answerPicture = await page.locator('main [data-companion-answer="correct"] [aria-hidden="true"]').innerText()
          const questionPicture = await page.locator('main section [aria-hidden="true"]').first().innerText().catch(() => '')
          assert.notEqual(questionPicture, answerPicture, `${moduleId} play ${played}: the question does not show the answer picture`)
        }
        if (await page.getByText('One more comes. How many now?').isVisible()) {
          await expect(page.locator('[data-testid="toddler-counting-scene"] [data-new="true"]')).toHaveCount(1)
        }
        if (question === 0) {
          await fits(`${moduleId} play ${played}`)
          if (moduleId === 'animals' || played > 0) await page.screenshot({ path: `tmp/other-ages-${moduleId}-play${played}.png` })
          // A wrong tap keeps the child on the same question with a clue.
          await page.locator('main [data-companion-answer="wrong"]').first().click()
          await expect(page.getByText('Good try — use Bumi’s clue!')).toBeVisible()
          await expect(page.getByText('Good try — use Bumi’s clue!')).toBeHidden({ timeout: 7000 })
          await expect(counter(1)).toBeVisible()
        }
        await page.locator('main [data-companion-answer="correct"]').first().click()
        await expect(page.getByText('You found it!', { exact: true })).toBeVisible()
      }
      await expect(page.getByText('Callback received: yes')).toBeVisible({ timeout: 9000 })
      await expect(page.getByText(`Callback score: ${total - 1} / ${total}.`)).toBeVisible()
      if (played > 0) assert.ok(prompts.size >= 3, `${moduleId} play ${played}: asks in more than one way (${[...prompts].join(' | ')})`)
      if (last) {
        // The finish screen leads to a different game, not back into this one.
        const next = page.getByTestId('completion-continue')
        await expect(next).toHaveText(/Next: .*Next Game/, { timeout: 9000 })
        await next.click()
        assert.equal(await page.evaluate(() => window.__toddlerWent), 'next')
      }
    }
    passed.push(`3-4 ${moduleId}: plays of 4, 6 and 8 questions, each with one supported answer; later plays ask in new ways; finish offers the next game`)
  }

  // ── 7-9: maths, grammar, science and reading on a first, fifth and eighth visit.
  // Each must be playable to the end with a full score, and later visits must bring new kinds of question.
  const counterText = () => page.locator('span').filter({ hasText: /^\d+\/\d+$/ }).first().innerText()
  const playThrough = async (label, afterCorrect) => {
    const total = Number((await counterText()).split('/')[1])
    const asked = []
    for (let question = 1; question <= total; question++) {
      await expect(page.locator('span').filter({ hasText: new RegExp(`^${question}/${total}$`) }).first()).toBeVisible({ timeout: 9000 })
      asked.push((await page.locator('main, #root').first().innerText()).slice(0, 4000))
      await expect(page.locator('[data-companion-answer="correct"]')).toHaveCount(1)
      await page.locator('[data-companion-answer="correct"]').click()
      if (afterCorrect) await afterCorrect(question, total)
    }
    await expect(page.getByText('Callback received: yes')).toBeVisible({ timeout: 9000 })
    assert.deepEqual(await result(), { correct: total, total }, `${label}: full score`)
    return { total, asked }
  }
  const seenAcrossVisits = {}
  for (const played of [0, 4, 7]) {
    // Fractions: the answers are computed, so a wrong key would show up as no single right choice.
    await page.goto(`${origin}/test-ks2-modules.html?module=fractions&played=${played}`)
    const fractions = await playThrough(`fractions visit ${played}`)
    assert.equal(fractions.total, played < 3 ? 10 : 12)
    await fits(`fractions visit ${played}`)

    await page.goto(`${origin}/test-ks2-modules.html?module=wordproblems&played=${played}`)
    const problems = await playThrough(`word problems visit ${played}`, async () => { await page.getByTestId('word-problem-next').click() })
    assert.equal(problems.total, 8)
    if (played === 7) await page.screenshot({ path: 'tmp/other-ages-wordproblems-visit7.png', fullPage: true })

    await page.goto(`${origin}/test-ks2-modules.html?module=grammar&played=${played}`)
    const grammar = await playThrough(`grammar visit ${played}`)
    assert.equal(grammar.total, played < 3 ? 10 : 12)

    await page.goto(`${origin}/test-ks2-modules.html?module=science&played=${played}`)
    await page.getByRole('button', { name: /Forces/ }).click()
    const science = await playThrough(`science visit ${played}`, async (question, total) => {
      await page.getByRole('button', { name: question === total ? /Finish/ : /Next/ }).click()
    })
    assert.equal(science.total, 5)
    if (played === 7) await page.screenshot({ path: 'tmp/other-ages-science-visit7.png', fullPage: true })

    await page.goto(`${origin}/test-ks2-modules.html?module=reading&played=${played}`)
    await expect(page.getByText('The Honeybee’s Dance')).toBeVisible()
    assert.equal(await page.getByRole('button').filter({ hasText: /Year [345] · \d questions/ }).count(), 9, 'nine passages are listed')
    await page.getByRole('button').filter({ hasText: 'How a Bridge Stays Up' }).click()
    await expect(page.getByText('A bridge looks still, but it is always at work.')).toBeVisible()
    await page.getByRole('button', { name: /question/i }).click()
    const reading = await playThrough(`reading visit ${played}`)
    assert.equal(reading.total, played < 3 ? 4 : 5, 'a deeper question joins from the fourth visit')
    if (played >= 3) await expect(page.getByText('5/5')).toBeVisible()

    seenAcrossVisits[played] = { fractions: fractions.asked, problems: problems.asked, grammar: grammar.asked, science: science.asked }
  }
  // Visits differ: the eighth visit must not simply repeat the first.
  for (const module of ['fractions', 'problems', 'grammar', 'science']) {
    const first = seenAcrossVisits[0][module].join('\n'), later = seenAcrossVisits[7][module].join('\n')
    assert.notEqual(first, later, `${module}: a later visit shows different questions`)
  }
  passed.push('7-9 fractions, word problems, grammar, science and reading: full score on a first, fifth and eighth visit; later visits differ; nine reading passages; a deeper reading question from the fourth visit')

  // ── Quiz show stage: the background is a real gradient for the youngest and oldest.
  for (const age of ['toddler', 'junior']) {
    await page.goto(`${origin}/test-bloom-quiz.html?age=${age}`)
    const stage = page.getByRole('heading', { level: 1 }).locator('xpath=ancestor::div[contains(@class,"min-h-")][1]')
    await expect(stage).toBeVisible()
    assert.match(await stage.evaluate(node => getComputedStyle(node).backgroundImage), /^radial-gradient\(/, `${age} quiz intro has its stage background`)
    await page.screenshot({ path: `tmp/other-ages-quiz-${age}.png` })
    passed.push(`${age} quiz show: stage gradient renders`)
  }

  // ── 7-9 Game Arena: a replay can finish, and Other Games returns to the menu.
  await page.goto(`${origin}/test-ks2-modules.html?module=games`)
  const playQuiz = async () => {
    await page.getByRole('button', { name: /Enter the championship/ }).click()
    for (let question = 0; question < 20; question++) {
      if (await page.getByRole('button', { name: /Open my prize/ }).isVisible()) break
      await correct().click()
      await page.waitForTimeout(1250)
    }
    await page.getByRole('button', { name: /Open my prize/ }).click()
    await expect(page.getByRole('heading', { name: 'Game Complete' })).toBeVisible()
  }
  await page.getByRole('button', { name: /Brain Championship|QUIZ/i }).first().click()
  await playQuiz()
  const first = await result()
  assert.equal(first.game, 'quiz')
  await page.getByRole('button', { name: 'Play Again' }).click()
  await playQuiz() // Before the fix the second run could never reach Game Complete.
  await page.getByRole('button', { name: 'Other Games' }).click()
  await expect(page.getByText('Choose your mission')).toBeVisible()
  passed.push('7-9 Game Arena: replay completes; Other Games returns to the menu')

  // ── 7-9 Word problems: the working stays until the child moves on.
  await page.goto(`${origin}/test-ks2-modules.html?module=wordproblems`)
  const counter = page.locator('span').filter({ hasText: /^\d+\/\d+$/ }).first()
  const problems = Number((await counter.innerText()).split('/')[1])
  await correct().click()
  await expect(page.getByText('✓ Working out')).toBeVisible()
  await page.waitForTimeout(3500) // It used to vanish after 2.2 seconds.
  await expect(page.getByText('✓ Working out')).toBeVisible()
  await expect(counter).toHaveText(`1/${problems}`)
  await fits('word problem working')
  await page.screenshot({ path: 'tmp/other-ages-wordproblem.png', fullPage: true })
  await page.getByTestId('word-problem-next').click()
  await expect(counter).toHaveText(`2/${problems}`)
  // A wrong answer shows the hint and keeps the same problem.
  await page.locator('[data-companion-answer="wrong"]').first().click()
  await expect(page.getByText('💡 Hint')).toBeVisible({ timeout: 5000 })
  await expect(counter).toHaveText(`2/${problems}`)
  for (let problem = 2; problem <= problems; problem++) {
    await correct().click()
    await expect(page.getByTestId('word-problem-next')).toHaveText(problem === problems ? 'Finish' : 'Next problem')
    await page.getByTestId('word-problem-next').click()
  }
  assert.deepEqual(await result(), { correct: problems - 1, total: problems })
  passed.push(`7-9 word problems: working stays on screen; scored ${problems - 1}/${problems} with one supported answer`)

  // ── 7-9 Times tables: Try Again after Match Up starts Match Up again, not the timed quiz.
  await page.goto(`${origin}/test-ks2-modules.html?module=timestables`)
  const matchAll = async () => {
    const facts = page.getByRole('button').filter({ hasText: /^\d+ × \d+\s*$/ })
    await expect(facts).toHaveCount(6)
    for (const text of await facts.allInnerTexts()) {
      const [a, b] = text.match(/\d+/g).map(Number)
      await page.getByRole('button').filter({ hasText: new RegExp(`^${a} × ${b}\\s*$`) }).first().click()
      await page.getByRole('button', { name: String(a * b), exact: true }).first().click()
      await page.waitForTimeout(250)
    }
  }
  await page.getByRole('button', { name: /Match Up/ }).click()
  await matchAll()
  await expect(page.getByRole('button', { name: 'Try Again' })).toBeVisible({ timeout: 8000 })
  await page.getByRole('button', { name: 'Try Again' }).click()
  await expect(page.getByRole('button').filter({ hasText: /^\d+ × \d+\s*$/ })).toHaveCount(6)
  passed.push('7-9 times tables: Try Again repeats Match Up')

  // ── 7-9 Grammar: the glowing word responds to the keyboard.
  await page.goto(`${origin}/test-ks2-modules.html?module=grammar`)
  await expect(page.getByText('Drag or tap the glowing tile.')).toBeVisible()
  await page.getByTestId('grammar-target-block').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Now match the word to its job below.')).toBeVisible()
  passed.push('7-9 grammar: Enter works on the glowing word')

  // ── Piggy bank (7-9 rounds): the last message is cleared for the next question.
  await page.goto(`${origin}/test-ks2-modules.html?module=piggybank`)
  for (const coin of ['20p', '10p', '5p']) await page.getByRole('button', { name: coin, exact: true }).click()
  await page.getByRole('button', { name: 'Check' }).click()
  await expect(page.getByText('Perfect saving!')).toBeVisible()
  await expect(page.getByText('You earn 50p, save 20p, and spend 25p. How much is left?')).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Perfect saving!')).toHaveCount(0)
  passed.push('7-9 piggy bank: no stale message on the next question')

  // ── 7-9 lesson text corrections are what the child reads.
  await page.goto(`${origin}/test-ks2-modules.html?module=spirituality`)
  const text = await page.evaluate(() => fetch('/src/ks2/modules/SpiritualityModule.jsx').then(response => response.text()))
  assert.match(text, /the demon Maricha in disguise, sent by the demon king Ravana/)
  assert.match(text, /Scientists explain it another way/)
  passed.push('7-9 world faiths: golden deer and moon story wording served')

  assert.deepEqual(errors, [], `Page errors: ${errors.join(' | ')}`)
  for (const line of passed) console.log(`PASS  ${line}`)
  console.log(`\nAll ${passed.length} checks passed.`)
} finally {
  await browser.close()
}
