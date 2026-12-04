// Synthetic data and auth only; no production family records or email calls.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { buildFounderRetentionReport } from '../src/utils/founderRetention.js'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const now = new Date('2026-07-30T12:00:00Z')
const authUsers = ['old', 'new', 'fresh'].map((id, index) => ({ id, email: `parent-${id}@family-mail.invalid`, email_confirmed_at: '2026-07-25T12:00:00Z', created_at: index ? '2026-07-25T12:00:00Z' : '2026-01-01T12:00:00Z' }))
const source = {
  authUsers,
  guardians: authUsers.map(user => ({ user_id: user.id, email: user.email, registered_at: user.created_at })),
  profiles: authUsers.map(user => ({ id: `profile-${user.id}`, user_id: user.id, age_group: 'early', created_at: '2026-07-25T12:00:00Z' })),
  progressRows: authUsers.map(user => ({ profile_id: `profile-${user.id}`, user_id: user.id, progress: {
    sessions: user.id === 'fresh' ? [] : [{ module: 'phonics', date: Date.parse('2026-07-25T12:00:00Z') }],
    returnReminder: { enabled: true, time: '18:00', timezone: 'UTC' },
  } })),
}
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const errors = [], requests = [], sends = []
  let held, failNext = false, failHtml = false
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: `export const supabase={auth:{getSession:async()=>({data:{session:{access_token:'synthetic-founder-token'}}})}}; export const isSupabaseConfigured=true;` })
    if (url.pathname === '/src/test-founder-dashboard.jsx') {
      const response = await route.fetch()
      return route.fulfill({ response, body: (await response.text()).replace('initialData: REPORT', 'initialData: null').replace('jsxDEV(Harness, {},', 'jsxDEV(React.StrictMode, {children: React.createElement(Harness)},').replace('return { sent: 2, failed: 0 };', 'return { accepted: 1, sent: 0, failed: 1 };') })
    }
    if (url.pathname === '/api/founder-reactivation') { sends.push(true); return route.abort() }
    if (url.pathname === '/api/founder-retention') {
      assert.equal(route.request().headers().authorization, 'Bearer synthetic-founder-token')
      requests.push(url)
      if (failHtml) return route.fulfill({ status: 503, contentType: 'text/html', body: '<h1>Service unavailable</h1>' })
      if (failNext) return route.fulfill({ status: 502, json: { error: 'Could not load a complete retention snapshot. No partial totals are shown. Please retry.' } })
      if (requests.length === 1) { held = route; return }
      const report = buildFounderRetentionReport(source, { now, timezone: 'UTC', rangeDays: Number(url.searchParams.get('days')), signupSince: url.searchParams.get('signupSince') || '' })
      return route.fulfill({ json: report })
    }
    if (url.pathname.startsWith('/api/')) return route.abort()
    return route.continue()
  })
  await page.goto(`${origin}/test-founder-dashboard.html`)
  const cohort = page.getByRole('region', { name: 'Family signup cohort' })
  const input = page.getByLabel('Family signup date from')
  await expect(cohort).toBeVisible()
  assert.ok(held, 'StrictMode made an earlier request')
  const stale = buildFounderRetentionReport({}, { now })
  stale.summary.totalProfiles = 999
  await held.fulfill({ json: stale })
  await page.waitForTimeout(100)
  await expect(page.getByText('999', { exact: true })).toHaveCount(0)
  await input.fill('2026-07-25')
  await expect(cohort.getByRole('status')).toContainText('from 2026-07-25')
  await expect(cohort).toContainText('imported guest activity')
  await expect(page.getByRole('button', { name: 'Review one-time send', exact: true })).toBeDisabled()
  assert.equal(requests.at(-1).searchParams.get('signupSince'), '2026-07-25')
  await page.getByRole('button', { name: '7d', exact: true }).click()
  await expect(cohort).toBeVisible()
  assert.equal(requests.at(-1).searchParams.get('signupSince'), '2026-07-25')
  assert.equal(requests.at(-1).searchParams.get('days'), '7')
  await cohort.scrollIntoViewIfNeeded()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await cohort.screenshot({ path: 'tmp/founder-signup-cohort-mobile.png' })
  await page.setViewportSize({ width: 1280, height: 900 })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await page.getByRole('button', { name: 'All signup dates', exact: true }).click()
  await expect(cohort.getByRole('status')).toHaveText('All signup dates')
  assert.equal(requests.at(-1).searchParams.has('signupSince'), false)
  await expect(page.getByRole('button', { name: 'Review one-time send', exact: true })).toBeEnabled()
  await page.getByRole('button', { name: 'Review one-time send', exact: true }).click()
  await expect(page.getByTestId('reactivation-confirmation')).toContainText('in this batch')
  await page.getByRole('button', { name: 'Send now', exact: true }).click()
  await expect(page.getByTestId('reactivation-result')).toContainText('accepted by the email provider')
  await expect(page.getByTestId('reactivation-result')).toContainText('review before retrying')
  failNext = true
  await page.getByRole('button', { name: 'Refresh retention data', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Founder dashboard unavailable', exact: true })).toBeVisible()
  await expect(page.getByText('No partial totals are shown.', { exact: false })).toBeVisible()
  await expect(page.getByTestId('founder-retention-dashboard')).toHaveCount(0)
  failNext = false
  failHtml = true
  await page.getByRole('button', { name: 'Retry', exact: true }).click()
  await expect(page.getByText('Retention request failed (HTTP 503). Please retry.', { exact: true })).toBeVisible()
  failHtml = false
  await page.getByRole('button', { name: 'Retry', exact: true }).click()
  await expect(cohort).toBeVisible()
  assert.deepEqual(sends, [])
  assert.deepEqual(errors, [])
  console.log('PASS: signup filter/auth, stale result ignored, campaign guards/warning, incomplete snapshot hides prior totals and retries, mobile/desktop fit; synthetic data only')
} finally { await browser.close() }
