// Local completion fixture; synthetic events, all external/voice/API requests blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  for (const [age, module, width, height, result] of [
    ['toddler', 'numbers', 320, 568, { stars: 0, total: 4, correct: 0 }],
    ['early', 'tricky', 390, 844, { stars: 14, total: 15, correct: 13, firstTryCorrect: 13, supportedCorrect: 2 }],
    ['junior', 'fractions', 1366, 900, { stars: 8, total: 10, correct: 8 }],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
    })
    await page.goto(`${origin}/test-companion-bond.html?age=${age}&module=${module}`)
    const trigger = page.getByRole('button', { name: 'Finish and show reward', exact: true })
    await trigger.focus()
    const before = await page.evaluate(() => window.__treasureProgress.totalStars)
    await page.evaluate(result => window.dispatchEvent(new CustomEvent('bloom:game-complete', { detail: result })), { module, ...result })
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    assert.equal(await dialog.evaluate(node => node.matches(':modal')), true)
    await expect(page.locator('#completion-title')).toBeFocused()
    await expect(page.getByTestId('completion-stars')).toHaveAttribute('aria-label', `${result.stars} stars earned`)
    await expect(page.getByRole('region', { name: 'Try together away from the screen' })).toBeVisible()
    if (age === 'toddler') await expect(dialog).toContainText('0 of 4 choices correct')
    if (age === 'early') await expect(dialog).toContainText('13 on first try · 2 after another go')
    const finish = dialog.getByRole('button', { name: 'Finish for now', exact: true })
    const box = await finish.boundingBox()
    assert.ok(box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= height && box.height >= 44)
    for (let tab = 0; tab < 8; tab++) {
      await page.keyboard.press('Tab')
      assert.equal(await dialog.evaluate(node => node.contains(document.activeElement) || document.activeElement === document.body), true, 'Tab may reach browser chrome, but must not focus the background game')
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await page.screenshot({ path: `tmp/completion-dialog-${age}.png` })
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect.poll(() => page.evaluate(() => window.__gameFeelHomeCount)).toBe(1)
    await expect(trigger).toBeFocused()
    assert.equal(await page.evaluate(() => window.__treasureProgress.totalStars), before, 'Viewing or dismissing a reward must not award again')
    assert.deepEqual(errors, [])
    await page.close()
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  await page.goto(`${origin}/test-companion-bond.html`)
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('bloom:game-complete', { detail: { module: 'math', stars: 0, correct: 0, total: 4 } })))
  const finish = page.getByRole('button', { name: 'Finish for now', exact: true })
  await expect(finish).toBeVisible()
  await expect(page.getByTestId('completion-continue')).toBeHidden()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.waitForTimeout(1600)
  await expect(page.getByTestId('completion-continue')).toBeHidden()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.getByRole('button', { name: 'Skip celebration animation' }).click()
  await expect(page.getByTestId('completion-sparkles')).toHaveCount(0)
  await expect(page.getByTestId('completion-continue')).toBeVisible()
  await page.waitForTimeout(1600)
  await expect(page.getByTestId('completion-continue')).toBeVisible()
  await finish.click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => window.__gameFeelHomeCount)).toBe(1)
  await page.close()
  console.log('PASS: accurate 0/14/8-star rewards, partial and supported results, take-home ideas, phone fit, native focus containment/restoration, Escape/Finish and paused/skippable celebration. Synthetic fixture only.')
} finally { await browser.close() }
