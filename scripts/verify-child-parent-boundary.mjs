// Synthetic completed profiles, actual age routers; no provider requests or reminder changes.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch()
try {
  for (const [age, module, explore] of [['tiny', 'numbers', 'Explore'], ['picnic', 'math', 'Explore'], ['market', 'reading', 'Explore all subjects']]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
      if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
      return route.continue()
    })
    await page.goto(`${origin}/robots.txt`)
    await page.evaluate(module => localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ avatar: 'rumi', totalStars: 1, sessions: [{ module, date: Date.now() - 1000, total: 1, correct: 1, stars: 1 }] })), module)
    await page.goto(`${origin}/test-${age}-profile.html`)
    const nextTitle = await page.getByRole('region', { name: 'Your next activity' }).locator('h3').innerText()
    await page.getByRole('button', { name: new RegExp(`^${explore}`) }).click()
    await page.waitForTimeout(1200)
    await expect(page.getByTestId('first-mission-return-prompt')).toHaveCount(0)
    if (age === 'picnic') await page.getByRole('button', { name: 'All Bloom activities', exact: false }).click()
    await expect(page.locator('.activity-library')).toBeVisible()
    await page.locator('.activity-library').getByRole('button', { name: 'Parents', exact: true }).click()
    for (const digit of ['1', '2', '3', '4']) await page.getByRole('button', { name: digit, exact: true }).click()
    await expect(page.getByTestId('parent-reminder-shortcut')).toBeVisible()
    await expect(page.getByTestId('parent-daily-journey')).toContainText(nextTitle)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
    assert.equal(Boolean(saved.returnReminder?.enabled || saved.returnReminder?.pushEnabled), false)
    await page.close()
  }
  console.log('PASS: completed Tiny/Early/Junior profiles Explore without parent sign-up popups; PIN-protected Parents retains reminder settings, no consent/subscription changes.')
} finally { await browser.close() }
