// Real Early account router with synthetic local progress; no provider calls.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { FOUNDATION_MODULE_CATALOG } from '../src/utils/foundationRecommendations.js'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch()
try {
 for (const [width, height] of [[320, 568], [390, 844], [1366, 900]]) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block' })
  const errors = []
  if (width === 390) await page.clock.install()
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === origin && url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};const speak=text=>{window.reviewSpeech=text};export function useSpeech(){return {speak,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
    return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  await page.goto(`${origin}/test-picnic-profile.html`)
  await page.evaluate(() => { window.reviewStarts=[]; window.addEventListener('bloom:module-started', event => window.reviewStarts.push(event.detail.moduleId)) })
  await page.getByRole('button', { name: 'Explore', exact: true }).click()
  await page.getByRole('button', { name: 'All Bloom activities', exact: false }).click()
  await expect(page.locator('.activity-library')).toBeVisible()
  await expect(page.getByTestId('session-timer')).toHaveCount(0)
  await expect(page.locator('.activity-library').getByRole('button', { name: 'Parents', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Bumi learning guide', exact: true })).toHaveCount(0)
  for (const item of FOUNDATION_MODULE_CATALOG.early) {
    const card = page.getByRole('button', { name: `Play ${item.label}`, exact: true })
    await expect(card).toHaveCount(1)
    assert.ok((await card.locator('.child-tile-label>span').innerText()).trim(), `${item.id} has a description`)
  }
  for (const id of ['mixing-lab','worldmap','planets','bodyparts','colours','piggybank']) await expect(page.locator(`[data-activity-art="${id}"]`).first()).toHaveCount(1)
  await page.getByRole('button', { name: 'Hear about World Explorer', exact: true }).click()
  assert.equal(await page.evaluate(() => window.reviewSpeech), 'World Explorer. Explore places around the world. Tap the picture to play.')
  await page.evaluate(() => scrollTo(0, 0))
  await page.screenshot({ path: `tmp/early-library-${width}.png` })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await page.getByRole('button', { name: 'Play Wonder Lab', exact: true }).click()
  await expect(page.getByTestId('science-investigation-map')).toBeVisible()
  await expect(page.getByRole('button', { name: /Let.s explore/ })).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1'))?.childInterest?.active?.moduleId)).toBe('science')
  await expect.poll(() => page.evaluate(() => window.reviewStarts)).toEqual(['science'])
  await page.locator('.adventure-frame-nav').getByRole('button', { name: 'Home', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Your next activity' })).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
  assert.equal(saved.totalStars, 0)
  assert.equal(saved.sessions.length, 0)
  for (const type of ['activation_primary_tap', 'activation_activity_started']) {
    assert.deepEqual(saved.retentionTelemetry.events.filter(event => event.type === type).map(event => event.module), ['science'])
  }
  if (width === 390) {
    await page.getByRole('button', { name: 'Explore', exact: true }).click()
    await page.getByRole('button', { name: 'All Bloom activities', exact: false }).click()
    await expect(page.locator('.activity-library')).toBeVisible()
    await expect(page.getByTestId('session-timer')).toHaveCount(0)
    await page.clock.fastForward(30 * 60 * 1000)
    await expect(page.getByRole('heading', { name: 'Break Time!', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Break Time!', exact: true })).toBeFocused()
  }
  assert.deepEqual(errors, [])
  await page.close()
 }
  console.log('PASS: Early 320/390/1366 picture library, all cards/descriptions, subject artwork, Hear, direct science/start without substitution, return Home and no scores/sessions.')
} finally { await browser.close() }
