// Production preview/live build only; no credentials, sign-up or provider calls.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5188'
const browser = await chromium.launch({ headless: true })
try {
  for (const path of ['/play/story', '/play', '/play/float', '/play/shadow', '/play/mix', '/play/maths', '/check/phonics']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })
    const page = await context.newPage(), scripts = [], errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => { const url = new URL(request.url()); if (url.origin === origin && url.pathname.endsWith('.js')) scripts.push(url.pathname) })
    await page.route('**/*', route => { const url = new URL(route.request().url()); return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort() })
    await page.goto(`${origin}${path}`, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('main').first()).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    assert.equal(scripts.some(name => /\/supabase-/.test(name)), false, `${path}: optional account SDK is not needed to open a free sample`)
    assert.equal(scripts.some(name => /\/App-/.test(name)), false, `${path}: signed-in app remains lazy`)
    if (path === '/play/story') {
      const decoded = await page.evaluate(() => performance.getEntriesByType('resource').filter(entry => new URL(entry.name).origin === location.origin && /\/assets\/.*\.js$/.test(new URL(entry.name).pathname)).reduce((sum, entry) => sum + entry.decodedBodySize, 0))
      console.log(JSON.stringify({ path, decodedJavaScriptBytes: decoded }))
      await page.goto(`${origin}/?app=1`, { waitUntil: 'domcontentloaded' })
      await expect(page.getByRole('heading', { name: 'Parent Setup', exact: true })).toBeVisible()
      assert.equal(scripts.some(name => /\/supabase-/.test(name)), true, 'the real parent-account route loads its SDK when opened')
      assert.equal(await page.evaluate(() => localStorage.getItem('eduapp_guardian_v1')), null, 'no account created')
    }
    assert.deepEqual(errors, [])
    await context.close()
  }
  console.log('PASS: seven real production guest entries render without Supabase/App chunks; parent setup loads its account SDK on demand. External/APIs blocked; no account created.')
} finally { await browser.close() }
