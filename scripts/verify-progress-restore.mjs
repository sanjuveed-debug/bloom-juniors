// Actual hook and durable outbox under stalled cloud reads. No external requests
// or real profiles; the cloud boundary is replaced before any module executes.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured = true; export const supabase = null;' })
    if (url.pathname === '/src/services/cloudStore.js' && !url.searchParams.has('merge-only')) return route.fulfill({ contentType: 'application/javascript', body: `
      export { mergeProgress } from '/src/services/cloudStore.js?merge-only';
      window.cloudSaves = [];
      export const loadCloudProgress = () => new Promise(resolve => { window.resolveCloud = resolve });
      export const saveCloudProgress = async (_, data) => { window.cloudSaves.push(data) };
    ` })
    return route.continue()
  })
  const path = `${origin}/test-progress-restore.html`
  await page.goto(path)
  const stars = page.getByRole('status', { name: 'Saved stars' })
  await expect(stars).toHaveText('0')
  await page.getByRole('button', { name: 'Save a discovery' }).click()
  await page.getByRole('button', { name: 'Save a discovery' }).click()
  await expect(stars).toHaveText('2')
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('eduapp_progress_restore-review')))
  const pending = () => page.evaluate(() => JSON.parse(localStorage.getItem('eduapp_sync_outbox_restore-review')))
  assert.equal((await stored()).stars, 2)
  assert.equal((await pending()).stars, 2)
  assert.equal(await page.evaluate(() => window.cloudSaves.length), 0)
  await page.evaluate(() => window.resolveCloud({ stars: 20, totalStars: 20, updatedAt: 100 }))
  await expect(stars).toHaveText('22')
  await expect.poll(async () => (await pending())?.stars).toBe(22)
  await expect.poll(() => page.evaluate(() => window.cloudSaves.at(-1)?.stars)).toBe(22)

  // Reload with saved work, leave the cloud response pending past its deadline.
  await page.reload()
  await expect(stars).toHaveText('22')
  await page.getByRole('button', { name: 'Save a discovery' }).click()
  await expect(stars).toHaveText('23')
  await expect.poll(() => page.evaluate(() => window.cloudSaves.at(-1)?.stars), { timeout: 14000 }).toBe(23)
  await page.evaluate(() => window.resolveCloud({ stars: 999, updatedAt: Date.now() }))
  await expect(stars).toHaveText('23')
  await page.reload()
  await page.getByRole('button', { name: 'Save a discovery' }).click()
  await expect(stars).toHaveText('24')
  await page.getByRole('button', { name: 'Leave child' }).click()
  await page.evaluate(() => window.resolveCloud({ stars: 999 }))
  assert.equal((await stored()).stars, 24)
  assert.equal((await pending()).stars, 24)
  assert.deepEqual(errors, [])
  console.log('PASS: actual hook in StrictMode responds/persists during cloud restore, replays once against cloud work, times out safely, ignores late reads, and retains work after leaving. Synthetic profile; no external requests.')
} finally { await browser.close() }
