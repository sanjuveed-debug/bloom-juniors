// Actual app router; auth/profile-list boundaries are synthetic, all APIs blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/hooks/useGuardian.js') return route.fulfill({ contentType: 'application/javascript', body: `
      import React from '/node_modules/.vite/deps/react.js'; const {useState}=React;
      export function useGuardian(){const [signedIn,setSignedIn]=useState(true);return {
        guardian:{ownerId:'synthetic-owner',email:'parent@example.test',guardianName:'Synthetic parent',pin:'1234',classroomMode:new URLSearchParams(location.search).get('classroom')==='1'},
        isLoggedIn:signedIn,initializing:false,logout:async()=>setSignedIn(false),verifyParentPin:async value=>value==='1234'
      }}
    ` })
    if (url.pathname === '/src/hooks/useProfiles.js') return route.fulfill({ contentType: 'application/javascript', body: `
      import React from '/node_modules/.vite/deps/react.js'; const {useState}=React;
      export const PROFILE_COLORS=[{bg:'#fff',color:'#285541',name:'Green'}];
      export function useProfiles(){
        const profiles=[{id:'child-a',name:'Synthetic A',ageGroup:'early',colorIdx:0},{id:'child-b',name:'Synthetic B',ageGroup:'early',colorIdx:0},{id:'older',name:'Synthetic Older',ageGroup:'junior',colorIdx:0},{id:'younger',name:'Synthetic Younger',ageGroup:'toddler',colorIdx:0}];
        const [activeId,setActive]=useState(()=>localStorage.getItem('review-active-child')||'child-b');
        return {profiles,activeId,activeProfile:profiles.find(p=>p.id===activeId),switchProfile(id){localStorage.setItem('review-active-child',id||'');setActive(id)}}
      }
    ` })
    return route.continue()
  })
  const choose = page.getByRole('heading', { name: 'Whose adventure shall we open?' })
  const story = page.getByRole('heading', { name: 'Bumi and the Giant Shadow', exact: true })
  const open = async query => { await page.goto(`${origin}/?app=1&${query}`) }
  await open('target=story&profile=child-a&utm_source=return_push')
  await expect(choose).toBeVisible()
  await expect(choose).toBeFocused()
  await expect(story).toHaveCount(0)
  const analytics = await page.evaluate(() => window.dataLayer.find(call => call[0] === 'set')[1])
  assert.equal(new URL(analytics.page_location).searchParams.has('profile'), false)
  assert.equal(new URL(analytics.page_location).searchParams.get('utm_source'), 'return_push')
  await page.screenshot({ path: 'tmp/return-profile-choice-mobile.png' })
  await page.reload()
  await expect(choose).toBeVisible()
  assert.equal(new URL(page.url()).searchParams.get('profile'), 'child-a', 'refresh before selection retains the intended recipient')
  await expect(page.getByRole('button', { name: 'Continue for Synthetic B', exact: true })).toHaveCount(0)
  assert.equal(await page.evaluate(() => localStorage.getItem('eduapp_progress_child-b')), null, 'the wrong child app never mounts')
  await page.getByRole('button', { name: 'Continue for Synthetic A', exact: true }).click()
  await expect(story).toBeVisible()
  await page.waitForURL(url => !url.searchParams.has('target'))
  assert.equal(await page.evaluate(() => localStorage.getItem('review-active-child')), 'child-a')
  assert.equal(new URL(page.url()).searchParams.has('profile'), false)
  assert.equal(new URL(page.url()).searchParams.has('target'), false)
  assert.equal(new URL(page.url()).searchParams.get('utm_source'), 'return_push')

  await page.evaluate(() => localStorage.setItem('review-active-child', 'child-b'))
  await open('target=story&profile=other-family')
  await expect(page.getByRole('heading', { name: 'Find this child’s adventure' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Continue for/ })).toHaveCount(0)
  await expect(story).toHaveCount(0)
  await page.getByRole('button', { name: 'Use another parent account', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Find this child’s adventure' })).toHaveCount(0)
  assert.equal(new URL(page.url()).searchParams.get('profile'), 'other-family', 'sign-in keeps the intended recipient')

  await open('target=story&utm_source=return_reminder')
  await expect(choose).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue for Synthetic A', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue for Synthetic B', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue for Synthetic Older', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Continue for Synthetic A', exact: true }).click()
  await expect(story).toBeVisible()
  await open('target=story&profile=child-a')
  await expect(story).toBeVisible()
  await expect(choose).toHaveCount(0)
  await open('target=reading&profile=child-a')
  await expect(page.getByRole('heading', { name: 'Find this child’s adventure' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Continue for/ })).toHaveCount(0)

  for (const [id, name, target, heading] of [
    ['older', 'Synthetic Older', 'reading', 'Reading Quest'],
    ['younger', 'Synthetic Younger', 'alphabet', 'Alphabet Play'],
  ]) {
    await open(`target=${target}&profile=${id}`)
    await expect(choose).toBeVisible()
    await page.getByRole('button', { name: `Continue for ${name}`, exact: true }).click()
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await page.waitForURL(url => !url.searchParams.has('target'))
    assert.equal(new URL(page.url()).searchParams.has('target'), false)
    assert.equal(await page.evaluate(() => localStorage.getItem('review-active-child')), id)
  }

  await page.evaluate(() => localStorage.setItem('review-active-child', 'child-b'))
  await open('target=story&profile=child-a&classroom=1')
  await expect(page.getByRole('heading', { name: 'Return through your class roster' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Continue for/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Return to Bloom', exact: true }).click()
  await page.waitForURL(url => !url.searchParams.has('target'))
  assert.equal(await page.evaluate(() => localStorage.getItem('review-active-child')), 'child-b', 'classroom dismissal never switches pupils or opens the roster')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  assert.deepEqual(errors, [])
  console.log('PASS: real router recipient choice before child mount, own-profile selection, unknown/other account, legacy age-filtered choice, matching active child, invalid-age rejection and classroom no-switch; synthetic auth only')
} finally { await browser.close() }
