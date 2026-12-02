// Aggregate fixture only; blocks all APIs and external services.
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
  await page.goto(`${origin}/test-founder-dashboard.html`)
  const story = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Bumi and the Giant Shadow', exact: true }) })
  await expect(story).toBeVisible()
  for (const [label, value] of [['Played or resumed', '2'], ['Finished', '1'], ['Played on 2+ days', '1'], ['Finished on 2+ days', '1']]) {
    const card = story.getByText(label, { exact: true }).locator('..')
    await expect(card.locator('p').nth(1)).toHaveText(value)
  }
  await expect(story).toContainText('not reconstructed history')
  await expect(story).toContainText('120 shared activity events')
  await expect(story).toContainText('legacy session activation above is reported separately')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await page.setViewportSize({ width: 1366, height: 900 })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  assert.deepEqual(errors, [])
  console.log('PASS: founder story repeat-use counts, legacy distinction, bounded history and mobile/desktop fit. Synthetic aggregate fixture, no API/account/email access.')
} finally { await browser.close() }
