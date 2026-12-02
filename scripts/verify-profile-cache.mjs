import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    localStorage.setItem('eduapp_profiles_v1:old', JSON.stringify([{ id: 'old-child', name: 'Previous family', ageGroup: 'early' }]))
    localStorage.setItem('eduapp_active_profile:old', 'old-child')
    localStorage.setItem('eduapp_profiles_v1', JSON.stringify([{ id: 'unlinked-child', name: 'Older device record' }]))
    localStorage.setItem('eduapp_progress_old-child', '{"stars":5}')
  })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: `
      export const isSupabaseConfigured = true;
      window.mockUser = 'old'; window.authListeners = new Set();
      window.changeAccount = id => { window.mockUser = id; for(const cb of window.authListeners) cb(id ? 'SIGNED_IN' : 'SIGNED_OUT', id ? {user:{id}} : null) };
      export const supabase = {auth:{onAuthStateChange(cb){ window.authListeners.add(cb); queueMicrotask(()=>{if(window.authListeners.has(cb))cb('INITIAL_SESSION',{user:{id:window.mockUser}})});return {data:{subscription:{unsubscribe(){window.authListeners.delete(cb)}}}} }}};
    ` })
    if (url.pathname === '/src/services/cloudStore.js') return route.fulfill({ contentType: 'application/javascript', body: `
      window.profileReads=[];window.profileWrites=[];
      export const loadCloudProfiles=()=>new Promise(resolve=>window.profileReads.push({owner:window.mockUser,resolve}));
      export const saveCloudProfile=async(profile,owner)=>{if(owner!==window.mockUser)throw Error('Account changed');window.profileWrites.push({profile,owner});};
      export const deleteCloudProfile=async()=>{};
    ` })
    return route.continue()
  })
  await page.goto(origin + '/test-profile-cache.html')
  const list = page.getByRole('list', { name: 'Child profiles' })
  const active = page.getByRole('status', { name: 'Active child' })
  await expect(list).toContainText('Previous family')
  await expect(active).toHaveText('old-child')
  await expect.poll(() => page.evaluate(() => window.profileReads.length)).toBe(1)
  await page.evaluate(() => { window.changeAccount(null); window.changeAccount('new') })
  await expect(list).not.toContainText('Previous family')
  await expect(active).toHaveText('none')
  await expect.poll(() => page.evaluate(() => window.profileReads.length)).toBe(2)
  await page.evaluate(() => window.profileReads[1].resolve([]))
  await expect(list.getByRole('listitem')).toHaveCount(0)
  await page.evaluate(() => window.profileReads[0].resolve([{ id: 'old-child', name: 'Previous family' }]))
  await expect(list.getByRole('listitem')).toHaveCount(0)
  assert.equal(await page.evaluate(() => window.profileWrites.length), 0, 'no cross-account migration of the unowned legacy cache')
  await page.getByRole('button', { name: 'Create child' }).click()
  await expect(list).toContainText('New synthetic child')
  await expect.poll(() => page.evaluate(() => window.profileWrites.length)).toBe(1)
  assert.equal(await page.evaluate(() => window.profileWrites[0].owner), 'new')
  await page.evaluate(() => { window.changeAccount(null); window.changeAccount('old') })
  await expect(list).toContainText('Previous family')
  await expect(list).not.toContainText('New synthetic child')
  await expect(active).toHaveText('old-child')
  assert.equal(await page.evaluate(() => localStorage.getItem('eduapp_progress_old-child')), '{"stars":5}')
  assert.ok(await page.evaluate(() => localStorage.getItem('eduapp_profiles_v1').includes('unlinked-child')))
  assert.deepEqual(errors, [])
  console.log('PASS: actual account cache in StrictMode isolates old/new families, rejects a stale list, creates only for the new owner, restores the previous owner offline and retains older unlinked metadata/progress. Synthetic data; no external requests.')
} finally { await browser.close() }
