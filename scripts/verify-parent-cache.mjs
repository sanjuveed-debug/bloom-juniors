// Real parent/profile hooks; synthetic accounts and mocked cloud boundaries only.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    if (localStorage.getItem('parent-review-seeded')) return
    localStorage.setItem('parent-review-seeded', 'yes')
    localStorage.setItem('eduapp_guardian_v1', JSON.stringify({ ownerId: 'old', guardianName: 'Synthetic parent', relationship: 'Parent', email: 'old@example.test', pin: '1234', consentAccepted: true }))
    localStorage.setItem('eduapp_session_v1', JSON.stringify({ loggedInAt: Date.now(), expiresAt: Date.now() + 3600000 }))
    localStorage.setItem('eduapp_profiles_v1:old', '[{"id":"old-child","name":"Own cached child"}]')
  })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: `
      export const isSupabaseConfigured=true;
      window.mockUser=sessionStorage.getItem('mock-auth-user')??'old'; const listeners=new Set();
      const session=()=>window.mockUser?{user:{id:window.mockUser,email:window.mockUser+'@example.test'},access_token:'synthetic',expires_at:Math.floor(Date.now()/1000)+3600}:null;
      window.changeAccount=id=>{window.mockUser=id||'';sessionStorage.setItem('mock-auth-user',window.mockUser);for(const cb of listeners)cb(id?'SIGNED_IN':'SIGNED_OUT',session())};
      export const supabase={auth:{getSession:async()=>({data:{session:session()}}),onAuthStateChange(cb){listeners.add(cb);queueMicrotask(()=>{if(listeners.has(cb))cb('INITIAL_SESSION',session())});return {data:{subscription:{unsubscribe(){listeners.delete(cb)}}}}}}};
    ` })
    if (url.pathname === '/src/services/cloudStore.js') return route.fulfill({ contentType: 'application/javascript', body: `
      export const loadCloudGuardian=async()=>{if(sessionStorage.getItem('fail-parent-read'))throw Error('offline');return JSON.parse(localStorage.getItem('eduapp_guardian_v1'))};
      export const loadCloudProfiles=async()=>window.mockUser?JSON.parse(localStorage.getItem('eduapp_profiles_v1:'+window.mockUser)||'[]'):null;
      export const saveCloudProfile=async()=>{throw Error('Unexpected write')};
      export const deleteCloudProfile=async()=>{};export const saveCloudGuardian=async()=>{};
      export const ensureCloudClass=async()=>null;export const verifyCloudParentPin=async()=>false;export const updateCloudParentPin=async()=>false;
    ` })
    return route.continue()
  })
  await page.goto(origin + '/test-parent-cache.html')
  const parent = page.getByRole('status', { name: 'Parent account' })
  const children = page.getByRole('list', { name: 'Child profiles' })
  await expect(parent).toHaveText('old@example.test')
  await expect(children).toContainText('Own cached child')
  await page.evaluate(() => { sessionStorage.setItem('fail-parent-read', 'yes'); window.changeAccount('new') })
  await expect(parent).toHaveText('Signed out')
  await expect(children).not.toContainText('Own cached child')
  await page.reload()
  await expect(parent).toHaveText('Signed out')
  await expect(page.getByText(/Parent details could not be restored for this account/)).toBeVisible()
  await expect(children).not.toContainText('Own cached child')
  await page.evaluate(() => window.changeAccount(null))
  await page.getByRole('button', { name: 'Unlock saved parent' }).click()
  await expect(parent).toHaveText('old@example.test')
  await expect(children).toContainText('Own cached child')
  assert.deepEqual(errors, [])
  console.log('PASS: actual parent/profile hooks reject another account cache during sign-in and failed reload, while a verified local PIN still restores its own offline child list. StrictMode; synthetic accounts; no external requests.')
} finally { await browser.close() }
