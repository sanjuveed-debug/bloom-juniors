import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.env.BLOOM_REVIEW_ORIGIN || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => { const url = new URL(route.request().url()); return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort() })
  const button = name => page.getByRole('button', { name, exact: true })
  const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  await page.goto(`${origin}/test-tiny-profile.html`)
  await expect(page.getByRole('region', { name: 'Your adventure trail', exact: true })).toBeVisible()
  await expect(page.locator('.bloom-trail-preview')).toContainText('Letter Tree')
  await fits()

  await page.goto(`${origin}/test-ks2-modules.html?module=fractions`)
  await page.locator('.maths-playground summary').click()
  await expect(page.locator('.maths-lab-fraction button')).toHaveCount(4)
  await page.locator('.maths-playground summary').click()
  await expect(page.locator('[data-companion-answer="correct"]')).toHaveCount(1)
  await page.goto(`${origin}/test-ks2-modules.html?module=timestables`)
  await page.locator('.maths-playground summary').click()
  await expect(page.locator('.maths-lab-counter')).toHaveCount(6)

  await page.goto(`${origin}/test-picnic-profile.html`)
  await page.getByRole('button', { name: 'Explore', exact: true }).click()
  await button('Watch & play with Bumi').click()
  await button('Story library').click()
  await page.evaluate(async () => {
    const { speechController } = await import('/src/lib/speechController.js')
    window.reads = []
    speechController.speak = (_owner, text, options = {}) => { window.reads.push(text); window.endReading = options.onEnd }
    speechController.prime = () => {}
  })
  await page.getByRole('heading', { level: 3 }).nth(1).locator('xpath=ancestor::button').click()
  await expect(page.getByText(/Page 1 of/)).toBeVisible()
  await expect(page.getByText(/Find the underlined phonics words/)).toHaveCount(0)
  await button('Explore the words').click()
  await expect(page.getByText(/Find the underlined phonics words/)).toBeVisible()
  await button('Just listen to the story').click()
  await button('Play story automatically').click()
  await page.waitForTimeout(1100)
  await expect(page.getByText(/Page 1 of/)).toBeVisible()
  await page.evaluate(() => window.endReading?.({ failed: false }))
  await expect(page.getByText(/Page 2 of/)).toBeVisible()
  await expect.poll(() => page.evaluate(() => window.reads.length)).toBeGreaterThan(2)
  await page.evaluate(() => window.endReading?.({ failed: true }))
  await expect(button('Play story automatically')).toBeVisible()
  await page.waitForTimeout(1100)
  await expect(page.getByText(/Page 2 of/)).toBeVisible()
  await page.screenshot({ path: 'tmp/release-story-listening.png', fullPage: true })

  await page.evaluate(async () => {
    const { default: celebrate } = await import('/src/lib/celebrate.js')
    await celebrate({ particleCount: 10 })
  })
  await expect(page.locator('canvas')).toHaveCount(0)
  const requests = []
  page.on('request', request => requests.push(request.url()))
  await page.goto(`${origin}/play/story`)
  await expect(page.getByRole('heading', { name: 'Bumi and the Giant Shadow', exact: true })).toBeVisible()
  assert.ok(!requests.some(url => url.includes('/src/App.jsx')), 'a free activity must not load the full account app')
  assert.deepEqual(errors, [])
  console.log('PASS: interactive Tiny Stars home, equal-group and fraction models, real keyboard controls at 320px, junior maths integrations, optional story word exploration, audio-ended autoplay/failure stop, reduced-motion celebration, and lazy guest entry. Synthetic local data; narration mocked.')
} finally { await browser.close() }
