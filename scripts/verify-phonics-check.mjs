// The free phonics check at /check/phonics: intro, a child who knows a few
// sounds (stops after the first group), "Not sure", the result page, the
// practice game, reload keeps the result, links and phone layout.
// usage: node scripts/verify-phonics-check.mjs [origin] (default http://127.0.0.1:5173)
// Voice requests (/api/tts) and external requests are blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { currentItem, restorePhonicsCheck } from '../src/utils/phonicsCheck.js'

const origin = process.argv[2] || 'http://127.0.0.1:5173'
await mkdir('tmp', { recursive: true })
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.hostname === new URL(origin).hostname && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  await page.goto(origin + '/check/phonics')
  await expect(page).toHaveTitle('Free Phonics Check for FS2 and Year 1 | Bloom Juniors')
  await expect(page.getByRole('heading', { name: 'Which letter sounds does your child know?' })).toBeVisible({ timeout: 30000 })
  await page.screenshot({ path: 'tmp/phonics-check-intro.png', fullPage: true })
  await page.getByRole('button', { name: 'Start the check' }).click()

  const knows = new Set(['s', 'a', 't', 'p', 'm'])
  const stored = async () => restorePhonicsCheck(await page.evaluate(() => JSON.parse(localStorage.getItem('bloom_guest_phonics_check_v1'))))
  const group = page.getByRole('group', { name: 'Choose the letters' })
  const unlocked = () => expect(group.getByRole('button').first()).toHaveAttribute('aria-disabled', 'false', { timeout: 8000 })
  for (let n = 0; n < 12; n++) {
    await expect(page.getByText(`First letter sounds · ${n + 1} of 12`)).toBeVisible()
    await expect.poll(async () => Object.keys((await stored()).answers).length).toBe(n)
    const item = currentItem(await stored())
    if (process.env.DEBUG) console.log(n, item.key, item.choices.join(""), (await group.getByRole("button").allInnerTexts()).join(""), await page.locator('p', { hasText: ' of 12' }).first().innerText())
    if (n === 0) {
      // A child tapping before the sound has played is ignored.
      await group.getByRole('button').first().click({ force: true })
      await page.waitForTimeout(900)
      assert.equal(Object.keys((await stored()).answers).length, 0, 'tap before listening is ignored')
    }
    await unlocked()
    if (n === 1) {
      // A double tap answers only this sound.
      const target = group.getByRole('button', { name: item.key, exact: true })
      await target.click()
      await target.click({ force: true })
      await expect(page.getByText('👍 Thank you!')).toBeVisible()
      await expect(page.getByText(`First letter sounds · 3 of 12`)).toBeVisible()
      const answers = (await stored()).answers
      assert.equal(Object.keys(answers).length, 2, 'double tap counted once')
      assert.equal(answers[item.key], 'known')
      knows.add(item.key)
      continue
    }
    if (knows.has(item.key)) await group.getByRole('button', { name: item.key, exact: true }).click()
    else if (n % 2) await page.getByRole('button', { name: 'Not sure' }).click()
    else await group.getByRole('button', { name: item.choices.find(c => c !== item.key), exact: true }).click()
    if (n === 2) await page.screenshot({ path: 'tmp/phonics-check-question.png' })
  }

  await expect(page.getByRole('heading', { name: `${knows.size} of 12 sounds recognised today` })).toBeVisible()
  await expect(page.getByText('We stopped before “more letter sounds”.')).toBeVisible()
  const focus = page.getByRole('heading', { name: 'Practise these this week' })
  await expect(focus).toBeVisible()
  assert.equal(await page.locator('li', { hasText: 'as in' }).count(), 6, 'six sounds to practise')
  await expect(page.getByRole('link', { name: 'Create a parent account →' })).toHaveAttribute('href', '/?app=1')
  await expect(page.getByRole('button', { name: 'Share with a parent' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeVisible()
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no horizontal overflow at 390px')
  await page.screenshot({ path: 'tmp/phonics-check-result.png', fullPage: true })

  // Reload keeps the result.
  await page.reload()
  await expect(page.getByRole('heading', { name: `${knows.size} of 12 sounds recognised today` })).toBeVisible({ timeout: 30000 })

  // The practice game: 12 rounds (six sounds twice), each answered by trying choices.
  await page.getByRole('button', { name: 'Practise these sounds now (2 minutes)' }).click()
  for (let round = 1; round <= 12; round++) {
    await expect(page.getByText(`Practice · ${round} of 12`)).toBeVisible()
    const choices = page.getByRole('region', { name: 'Practise the sounds' }).locator('.pc-cards button')
    for (let i = 0; i < 3; i++) {
      await choices.nth(i).click()
      await page.waitForTimeout(150)
      if (await page.getByText(/, as in /).isVisible()) break
    }
    try { await page.getByRole('button', { name: round < 12 ? 'Next sound' : 'Finish practice' }).click({ timeout: 5000 }) } catch (e) { await page.screenshot({ path: 'tmp/practice-fail.png', fullPage: true }); console.log('round', round, await page.getByRole('region', { name: 'Practise the sounds' }).innerText()); throw e }
  }
  await expect(page.getByText('Practice done.')).toBeVisible()

  // Check again starts fresh.
  await page.getByRole('button', { name: 'Check again' }).click()
  await expect(page.getByRole('button', { name: 'Start the check' })).toBeVisible()

  await page.setViewportSize({ width: 320, height: 700 })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no horizontal overflow at 320px')
  assert.deepEqual(errors, [])
  console.log('PASS: phonics check intro, 12 sounds with right, wrong and "Not sure", early stop, result with six to practise, reload, practice game, account and share links, 320/390px. Voice requests blocked.')
} finally { await browser.close() }
