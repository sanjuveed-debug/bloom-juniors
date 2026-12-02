import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'

const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  await page.goto(`${origin}/test-ks2-modules.html?module=games`)
  await page.getByRole('button', { name: /Sky Tower/ }).click()
  const correct = () => page.locator('[data-companion-answer="correct"]')
  await correct().click()
  await expect(page.getByText('Game points 20', { exact: true })).toBeVisible()
  await page.waitForTimeout(950)
  await page.locator('[data-companion-answer="wrong"]').first().click()
  await expect(page.getByText('Game points 15', { exact: true })).toBeVisible()
  await page.waitForTimeout(950)
  for (let index = 0; index < 5; index++) {
    await correct().click()
    await page.waitForTimeout(950)
  }
  await expect(page.getByRole('heading', { name: 'Game Complete' })).toBeVisible()
  const result = async () => JSON.parse(await page.getByRole('complementary', { name: 'Local review result' }).locator('pre').innerText())
  assert.deepEqual(await result(), { game: 'tower', points: 115, maxPoints: 120, stars: 3, xp: 29 })
  await page.getByRole('button', { name: 'Play Again' }).click()
  for (let index = 0; index < 6; index++) {
    await correct().click()
    await page.waitForTimeout(950)
  }
  await expect(page.getByRole('heading', { name: 'Game Complete' })).toBeVisible()
  assert.deepEqual(await result(), { game: 'tower', points: 120, maxPoints: 120, stars: 3, xp: 30 })
  await page.getByRole('button', { name: 'Other Games' }).click()
  await expect(page.getByText('Choose your mission')).toBeVisible()
  await page.addInitScript(() => localStorage.setItem('yaagvi_progress_v1', JSON.stringify({
    avatar: 'rumi', sessions: [
      { module: 'games', correct: 150, total: 150, accuracy: 100, stars: 150, date: Date.now() },
      { module: 'math', correct: 4, total: 5, accuracy: 80, stars: 3, date: Date.now() },
    ],
  })))
  await page.goto(`${origin}/test-picnic-profile.html`)
  await page.getByRole('button', { name: 'Parents', exact: true }).click()
  for (const digit of ['1', '2', '3', '4']) await page.getByRole('button', { name: digit, exact: true }).click()
  await page.getByRole('button', { name: 'Stats', exact: true }).click()
  await expect(page.getByText('150 game points / 150 · play, not answer accuracy', { exact: true })).toBeVisible()
  await expect(page.getByText('100%', { exact: true })).toHaveCount(0)
  await expect(page.getByText('80%', { exact: true }).first()).toBeVisible()
  assert.deepEqual(errors, [])
  console.log('PASS: mobile penalties, bounded rewards, replay/menu and PIN-gated legacy game reporting; no runtime errors')
} finally {
  await browser.close()
}
