import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: `
      export const isSupabaseConfigured=true;
      window.mockUser='owner'; const listeners=new Set();
      window.signIn=()=>{for(const cb of listeners)cb('SIGNED_IN',{user:{id:window.mockUser}})};
      export const supabase={auth:{onAuthStateChange(cb){
        listeners.add(cb);
        queueMicrotask(()=>{if(listeners.has(cb))cb('INITIAL_SESSION',{user:{id:window.mockUser}})});
        return {data:{subscription:{unsubscribe(){listeners.delete(cb)}}}};
      }}};
    ` })
    if (url.pathname === '/src/services/cloudStore.js') return route.fulfill({ contentType: 'application/javascript', body: `
      window.writes=[];window.deletes=[];window.blockSave=true;window.failDelete=false;window.holdRead=false;window.pendingReads=[];
      const rows=()=>JSON.parse(sessionStorage.getItem('cloud-profiles')||'[]');
      export const loadCloudProfiles=async()=>{const snapshot=rows();if(window.holdRead)return new Promise(resolve=>window.pendingReads.push(()=>resolve(snapshot)));return snapshot};
      export const saveCloudProfile=(profile,owner)=>new Promise((resolve,reject)=>{
        const write={profile,owner,resolve:()=>{const list=rows().filter(p=>p.id!==profile.id);sessionStorage.setItem('cloud-profiles',JSON.stringify([...list,profile]));resolve(profile)},reject:()=>reject(Error('Synthetic failed create'))};
        window.writes.push(write);if(!window.blockSave)write.resolve();
      });
      export const deleteCloudProfile=async(id,owner)=>{window.deletes.push({id,owner});if(window.failDelete)throw Error('Synthetic offline delete');sessionStorage.setItem('cloud-profiles',JSON.stringify(rows().filter(p=>p.id!==id)))};
    ` })
    return route.continue()
  })
  await page.goto(origin + '/test-profile-cache.html')
  // Wait for INITIAL_SESSION and its first cloud list to settle.
  await page.waitForTimeout(950)
  assert.deepEqual(errors, [], 'fixture must render before testing deletion')
  await page.getByRole('button', { name: 'Create child', exact: true }).click()
  const remove = page.getByRole('button', { name: 'Delete New synthetic child', exact: true })
  await expect(remove).toBeVisible()
  await expect.poll(() => page.evaluate(() => window.writes.length)).toBe(1)
  const id = await page.evaluate(() => window.writes[0].profile.id)
  await page.evaluate(id => {
    localStorage.setItem('eduapp_progress_'+id, '{"stars":3}')
    localStorage.setItem('eduapp_sync_outbox_'+id, '{"stars":4}')
  }, id)
  await remove.click()
  await expect(remove).toHaveCount(0)
  await page.evaluate(() => window.writes[0].resolve())
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('cloud-profiles')||'[]').length)).toBe(0)
  assert.equal(await page.evaluate(() => window.writes.length), 1, 'deleted create must not retry')
  assert.equal(await page.evaluate(id => localStorage.getItem('eduapp_sync_outbox_'+id), id), null)
  await page.evaluate(() => window.signIn())
  await page.waitForTimeout(950)
  await expect(remove).toHaveCount(0)
  await page.evaluate(() => { window.blockSave=false })
  await page.getByRole('button', { name: 'Create child', exact: true }).click()
  await expect.poll(() => page.evaluate(() => window.writes.length)).toBe(2)
  await page.evaluate(() => { window.holdRead=true; window.signIn() })
  await expect.poll(() => page.evaluate(() => window.pendingReads.length)).toBe(1)
  await remove.click()
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('cloud-profiles')).length)).toBe(0)
  await page.evaluate(() => window.pendingReads[0]())
  await expect(remove).toHaveCount(0)
  await page.evaluate(() => { window.holdRead=false; window.failDelete=true })
  await page.getByRole('button', { name: 'Create child', exact: true }).click()
  await expect.poll(() => page.evaluate(() => window.writes.length)).toBe(3)
  await remove.click()
  await expect.poll(() => page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('eduapp_profile_deletions_v1:owner'))).filter(Boolean).length)).toBe(1)
  assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem('cloud-profiles')).length), 1, 'offline cloud row remains until retry')
  await page.reload()
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('cloud-profiles')).length)).toBe(0)
  await expect(remove).toHaveCount(0)
  assert.ok(await page.evaluate(() => window.deletes.every(item => item.owner === 'owner')))
  assert.deepEqual(errors, [])
  console.log('PASS: delayed-create deletion, stale list rejection, local backup cleanup and offline deletion/reload retry in StrictMode; synthetic cloud only')
} finally { await browser.close() }
