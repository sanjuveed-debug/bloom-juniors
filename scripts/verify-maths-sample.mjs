// Browser check for the free mental maths sample linked from the public homepage.
// usage: node scripts/verify-maths-sample.mjs [origin] (default http://127.0.0.1:5173)
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'

const origin = process.argv[2] || 'http://127.0.0.1:5173'
const sums = [[2, 1], [3, 2], [4, 1], [5, 2], [6, 3]]
const browser = await chromium.launch({ headless: true })
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => { const target = new URL(route.request().url()); return target.origin !== origin || target.pathname.startsWith('/api/') ? route.abort() : route.continue() })
  const button = name => page.getByRole('button', { name, exact: true })
  const fits = async label => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Horizontal overflow: ${label}`)
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('bloom_guest_maths_v1')))

  // Homepage: the fourth example card leads to the sample.
  await page.goto(origin + '/')
  const card = page.locator('.public-adventure[href="/play/maths"]')
  await expect(card).toContainText('How many altogether?')
  await expect(card.locator('[data-activity-art="mental-maths"]')).toBeVisible()
  assert.equal(await page.locator('.public-adventure').count(), 5)
  const arts = await page.locator('.public-adventure [data-activity-art]').evaluateAll(nodes => nodes.map(node => node.dataset.activityArt))
  assert.equal(new Set(arts).size, 5, 'each example needs its own picture')
  await fits('homepage')
  await card.scrollIntoViewIfNeeded()
  await page.screenshot({ path: 'tmp/maths-sample-card-mobile.png' })
  await card.click()
  await page.waitForURL('**/play/maths')

  // The sample: no account, five ideas, look first, then think with the dots hidden.
  await expect(page.getByText('FREE PRACTICE · NO ACCOUNT NEEDED')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'How many altogether?' })).toBeVisible()
  assert.deepEqual(await stored(), { started: false, complete: false, plays: 0 })
  await expect(page.getByLabel('Continue with a parent account')).toHaveCount(0)
  await fits('sample start')
  // The main button must be readable: white text on a filled, dark-enough background.
  const contrast = await button('Hide the dots').evaluate(node => {
    const luminance = colour => { const [r, g, b] = colour.match(/[\d.]+/g).slice(0, 3).map(Number).map(c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4 }); return r * .2126 + g * .7152 + b * .0722 }
    const style = getComputedStyle(node)
    if (['rgba(0, 0, 0, 0)', 'transparent'].includes(style.backgroundColor)) return 0
    const fg = luminance(style.color), bg = luminance(style.backgroundColor)
    return (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05)
  })
  assert.ok(contrast >= 4.5, `"Hide the dots" needs 4.5:1 contrast, got ${contrast.toFixed(2)}`)
  await page.screenshot({ path: 'tmp/maths-sample-mobile.png' })
  for (const [index, [a, b]] of sums.entries()) {
    await expect(page.getByText(`Thinking with numbers · ${index + 1} of 5`)).toBeVisible()
    await expect(page.getByLabel(`${a} blue dots and ${b} orange dots`)).toBeVisible()
    await button('Hide the dots').click()
    await expect(page.getByLabel(`${a} blue dots and ${b} orange dots`)).toHaveCount(0)
    if (index === 0) {
      assert.equal((await stored()).started, true)
      // A wrong answer is met kindly, and the dots can be shown again.
      await button(String(a + b + 1)).click()
      await expect(page.getByText('Good try. You can look again, then have another go.')).toBeVisible()
      await button('Show the dots again').click()
      await expect(page.getByLabel(`${a} blue dots and ${b} orange dots`)).toBeVisible()
      await button('Hide the dots').click()
    }
    await button(String(a + b)).click()
    await expect(page.getByText(`${a} and ${b} make ${a + b}.`)).toBeVisible()
    if (index < sums.length - 1) await button('Next idea').click()
  }

  // Finishing: an away-from-screen idea, the grown-up invitation, and a saved record.
  await expect(page.getByText('Try it together: put a few small objects in two hands.')).toBeVisible()
  await expect(page.getByLabel('Continue with a parent account')).toBeVisible()
  assert.deepEqual(await stored(), { started: true, complete: true, plays: 1 })
  await fits('sample complete')
  await page.screenshot({ path: 'tmp/maths-sample-complete-mobile.png', fullPage: true })
  await button('Play again').click()
  await expect(page.getByText('Thinking with numbers · 1 of 5')).toBeVisible()
  await expect(button('Play again')).toHaveCount(0)

  // Reload keeps the completion; the back link returns to the examples.
  await page.reload()
  await expect(page.getByLabel('Continue with a parent account')).toBeVisible()
  await expect(page.getByText('Thinking with numbers · 1 of 5')).toBeVisible()
  await page.getByRole('link', { name: '← Adventures' }).click()
  await page.waitForURL(/\/#adventures$/)
  await expect(page.locator('.public-adventure[href="/play/maths"]')).toBeVisible()

  // Small phone and desktop layouts.
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(origin + '/play/maths')
  await button('Hide the dots').click()
  await fits('320px sample')
  for (const answer of await page.getByLabel('Choose an answer').getByRole('button').all()) { const box = await answer.boundingBox(); assert.ok(box.width >= 48 && box.height >= 48, 'answer button under 48px') }
  await page.goto(origin + '/')
  await fits('320px homepage')
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto(origin + '/')
  const tops = await page.locator('.public-adventure').evaluateAll(nodes => nodes.map(node => Math.round(node.getBoundingClientRect().top)))
  assert.equal(new Set(tops).size, 1, 'five examples sit in one row on a desktop')
  await page.locator('.public-adventures').scrollIntoViewIfNeeded()
  await page.screenshot({ path: 'tmp/maths-sample-cards-desktop.png' })
  await page.setViewportSize({ width: 1000, height: 900 })
  const tablet = await page.locator('.public-adventure').evaluateAll(nodes => nodes.map(node => Math.round(node.getBoundingClientRect().left)))
  assert.equal(new Set(tablet).size, 3, 'three columns on a tablet')
  await fits('tablet homepage')

  assert.deepEqual(errors, [])
  console.log('PASS: homepage card, five mental maths ideas with a retry, completion, saved record, replay, reload, back link, and 320/390/1000/1366px layouts.')
} finally {
  await browser.close()
}
