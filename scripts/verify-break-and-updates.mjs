import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  await page.addInitScript(() => {
    if (!localStorage.getItem('yaagvi_progress_v1')) localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ avatar: 'rumi', sessionMinutes: 0.04 }))
  })
  await page.goto(origin + '/test-picnic-profile.html')
  const dialog = page.getByRole('dialog', { name: 'Break Time!' })
  await expect(dialog).toBeVisible({ timeout: 15000 })
  await expect(page.getByRole('heading', { name: "Time's Up!" })).toHaveCount(0)
  await expect(dialog.getByRole('heading', { name: 'Break Time!' })).toBeFocused()
  await expect(dialog.getByRole('button', { name: 'Delete last PIN digit' })).toBeVisible()
  for (const digit of ['0', '0', '0', '0']) await dialog.getByRole('button', { name: digit, exact: true }).click()
  await expect(dialog.getByText('Wrong PIN. Try again.')).toBeVisible()
  await expect(dialog).toBeVisible()
  for (const digit of ['1', '2', '3', '4']) await dialog.getByRole('button', { name: digit, exact: true }).click()
  await expect(dialog).toHaveCount(0)

  await page.goto(origin + '/test-founder-dashboard.html')
  const offer = fail => page.evaluate(async fail => {
    window.updateInstalls = []
    const { offerAppUpdate } = await import('/src/utils/appUpdate.js')
    offerAppUpdate(reload => { if (fail) throw Error('Synthetic update failure'); window.updateInstalls.push(reload) })
  }, fail)
  await offer(false)
  const notice = page.getByRole('complementary', { name: 'App update' })
  await expect(notice).toBeVisible()
  assert.equal(await page.evaluate(() => window.updateInstalls.length), 0, 'never automatically reload a learning session')
  await notice.getByRole('button', { name: 'Update now' }).click()
  assert.deepEqual(await page.evaluate(() => window.updateInstalls), [true])
  await notice.getByRole('button', { name: 'Later' }).click()
  await expect(notice).toHaveCount(0)
  await page.reload()
  await offer(true)
  await notice.getByRole('button', { name: 'Update now' }).click()
  await expect(notice.getByRole('status')).toContainText('close all Bloom tabs')
  assert.deepEqual(errors, [])
  console.log('PASS: one focused break dialog, incorrect PIN remains locked, correct PIN restarts the timer, founder update notice requires an explicit tap and supports defer/failure. Synthetic profile; no external requests.')
} finally { await browser.close() }
