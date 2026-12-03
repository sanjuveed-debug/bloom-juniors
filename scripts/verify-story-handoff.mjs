// Public story only; isolated browser storage, voice/analytics endpoints blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  const pending = new Map()
  page.on('request', request => {
    const url = new URL(request.url())
    if (url.origin === origin && !url.pathname.startsWith('/api/')) pending.set(request, url.pathname)
  })
  page.on('requestfinished', request => pending.delete(request))
  page.on('requestfailed', request => pending.delete(request))
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  await page.goto(`${origin}/play/story`)
  const handoff = page.getByRole('region', { name: 'Continue with a parent account' })
  await expect(handoff).toHaveCount(0)
  await page.getByRole('button', { name: 'Watch & listen The story plays itself', exact: true }).click()
  for (let scene = 0; scene < 7; scene++) await page.getByRole('button', { name: 'Next scene →', exact: true }).click()
  await page.getByRole('button', { name: 'Our discovery →', exact: true }).click()
  await expect(handoff).toContainText('Keep this story in your child’s discoveries.')
  await expect(handoff.getByRole('link', { name: 'Save it with a parent account →', exact: true })).toHaveAttribute('href', '/?app=1')
  await expect(handoff.getByRole('link', { name: 'Make a giant shadow →', exact: true })).toHaveAttribute('href', '/play/shadow')
  await handoff.scrollIntoViewIfNeeded()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await handoff.screenshot({ path: 'tmp/story-parent-handoff-mobile.png' })
  await page.reload().catch(async error => {
    console.log(JSON.stringify({ phase: 'ending reload', pending: [...pending.values()], readyState: await page.evaluate(() => document.readyState).catch(() => 'unavailable'), endingVisible: await handoff.isVisible().catch(() => false) }))
    throw error
  })
  await expect(handoff).toBeVisible()
  await page.getByRole('button', { name: 'Play again', exact: true }).click()
  await expect(handoff).toHaveCount(0)
  assert.deepEqual(errors, [])
  console.log('PASS: public mobile story ending/account/free-activity links, reload/replay and fit; voice intentionally blocked, no account created')
} finally { await browser.close() }
