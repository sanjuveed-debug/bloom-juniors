import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = [], requests = []
  let signedIn = false, accepted = false
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname === '/api/weekly-digest') {
      requests.push({ headers: route.request().headers(), body: route.request().postDataJSON() })
      return route.fulfill({ status: accepted ? 200 : 202, json: accepted ? { ok: true } : { ok: false, skipped: true } })
    }
    if (url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: `
      export const isSupabaseConfigured=false;
      export const supabase={auth:{getSession:async()=>({data:{session:{access_token:'synthetic-parent-token'}}})}};
    ` })
    if (signedIn && url.pathname === '/src/test-picnic-profile.jsx') {
      const response = await route.fetch()
      return route.fulfill({ response, body: (await response.text()).replace('parentPin: "1234",', 'guardianEmail: "parent@example.test", parentPin: "1234",') })
    }
    return route.continue()
  })
  const open = async () => {
    await page.goto(`${origin}/test-picnic-profile.html`)
    await page.getByRole('button', { name: 'Parents', exact: true }).click()
    for (const digit of ['1', '2', '3', '4']) await page.getByRole('button', { name: digit, exact: true }).click()
    await page.getByRole('button', { name: 'Stats', exact: true }).click()
  }
  const send = page.getByRole('button', { name: 'Send Progress Report', exact: false })
  await open()
  await expect(send).toBeDisabled()
  await expect(page.getByRole('switch', { name: 'Weekly email report' })).toBeDisabled()
  await expect(page.getByText('Sign in with a verified parent email to send reports.')).toBeVisible()
  signedIn = true
  await open()
  await expect(send).toBeEnabled()
  await expect(page.getByText('parent@example.test', { exact: true }).last()).toBeVisible()
  await expect(page.getByPlaceholder('parent@email.com')).toHaveCount(0)
  await send.click()
  await expect(page.getByRole('alert')).toContainText('Report not sent')
  await expect(page.getByText('✅ Report sent!', { exact: true })).toHaveCount(0)
  accepted = true
  await send.click()
  await expect(page.getByText('✅ Report sent!', { exact: true })).toBeVisible()
  assert.equal(requests.length, 2)
  assert.ok(requests.every(r => r.headers.authorization === 'Bearer synthetic-parent-token' && r.body.parentEmail === 'parent@example.test'))
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  assert.deepEqual(errors, [])
  console.log('PASS: mobile parent report sign-in state, account recipient, bearer token, skipped/error/retry/success; mocked email boundary only')
} finally { await browser.close() }
