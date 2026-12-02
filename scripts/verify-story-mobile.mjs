// Isolated story review: voice and analytics blocked; no accounts or messages.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  for (const [width, height, reducedMotion = 'reduce'] of [[320, 568], [360, 640], [390, 844], [1366, 900], [390, 844, 'no-preference']]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
    })
    await page.goto(`${origin}/play/story`)
    const play = page.getByRole('button', { name: 'Play the story You control the torch', exact: true })
    const watch = page.getByRole('button', { name: 'Watch & listen The story plays itself', exact: true })
    await expect(play).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    if (width <= 600) {
      for (const button of [play, watch]) {
        const box = await button.boundingBox()
        assert.ok(box.y >= 0 && box.y + box.height <= height, `Start choice requires scrolling at ${width}px`)
      }
    }
    await page.screenshot({ path: `tmp/story-opening-${width}.png` })
    await watch.click()
    await expect(page.getByText('The voice could not play.', { exact: false })).toBeVisible()
    await expect(page.getByTestId('voice-unavailable')).toHaveCount(0)
    const next = page.getByRole('button', { name: 'Next scene →', exact: true })
    await expect(next).toBeEnabled()
    await page.waitForTimeout(2200)
    await expect(page.getByText('SCENE 1 OF 8', { exact: false })).toBeVisible()
    await next.click()
    await expect(page.getByText('SCENE 2 OF 8', { exact: false })).toBeVisible()
    await page.getByRole('button', { name: 'Pause story', exact: true }).click()
    await page.reload()
    await expect(page.getByRole('button', { name: 'Continue & play You control the torch', exact: true })).toBeVisible()
    await watch.click()
    await expect(page.getByText('SCENE 2 OF 8', { exact: false })).toBeVisible()
    // Other activities still use the shared notice; measure its real animated box.
    await page.evaluate(() => window.dispatchEvent(new Event('bloom:tts-unavailable')))
    const toast = page.getByTestId('voice-unavailable')
    await expect(toast).toBeVisible()
    await expect.poll(async () => {
      const r = await toast.boundingBox()
      return r.x >= 0 && r.x + r.width <= width && Math.abs(r.x + r.width / 2 - width / 2) < 1
    }).toBe(true)
    const dismiss = toast.getByRole('button', { name: 'Close voice message' })
    const closeBox = await dismiss.boundingBox()
    assert.ok(closeBox.width >= 44 && closeBox.height >= 44)
    await dismiss.focus()
    await page.keyboard.press('Enter')
    await expect(toast).toHaveCount(0)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('PASS: mobile story choices fit first screen, owned voice failure pauses with manual continuation, saved-scene resume; shared toast centred/dismissible without overflow at 320/360/390/1366px. Voice intentionally blocked.')
} finally { await browser.close() }
