// Actual app router; auth/profile-list boundaries are synthetic, all APIs blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { applyCollectionAction, COLLECTION_ADVENTURES } from '../src/utils/collectionAdventure.js'
import { applyMarketAction, marketTotals } from '../src/utils/marketMission.js'
import { buildPersonalizedReminder, buildReminderDeepLink } from '../src/utils/personalizedReminder.js'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false;export const supabase={auth:{getSession:async()=>({data:{session:null}})}}' })
    if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};export function useSpeech(){return {speak:(_text,options={})=>queueMicrotask(()=>options.onEnd?.()),stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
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

  for (const age of ['toddler', 'junior']) {
    const id = age === 'toddler' ? 'younger' : 'older'
    const name = age === 'toddler' ? 'Synthetic Younger' : 'Synthetic Older'
    let saved = { totalStars: 9, sessions: [] }
    const at = Date.now() - 1000
    if (age === 'toddler') {
      saved = applyCollectionAction(saved, 'tiny', { type: 'CHOOSE', index: 0 }, at)
      saved = applyCollectionAction(saved, 'tiny', { type: 'NEXT' }, at + 1)
      saved = applyCollectionAction(saved, 'tiny', { type: 'HELP' }, at + 2)
      saved = applyCollectionAction(saved, 'tiny', { type: 'CHOOSE', index: 0 }, at + 3)
    } else {
      for (const item of ['apple', 'water']) for (let n = 0; n < 4; n++) saved = applyMarketAction(saved, { type: 'QUANTITY', id: item, delta: 1 }, at)
      saved = applyMarketAction(saved, { type: 'CHECK_PLAN' }, at + 1)
      saved = applyMarketAction(saved, { type: 'HELP' }, at + 2)
      saved = applyMarketAction(saved, { type: 'ANSWER', value: '7' }, at + 3)
    }
    const recommendation = buildPersonalizedReminder({ progress: saved, profile: { id, name, age_group: age } })
    const search = new URL(buildReminderDeepLink(recommendation, 'return_reminder')).search.slice(1)
    const read = () => page.evaluate(id => JSON.parse(localStorage.getItem(`eduapp_progress_${id}`)), id)
    await page.evaluate(({ id, saved }) => {
      localStorage.setItem(`eduapp_progress_${id}`, JSON.stringify(saved))
      localStorage.setItem('review-active-child', 'child-b')
    }, { id, saved })
    await page.goto(`${origin}/?${search}`)
    await expect(choose).toBeVisible()
    await page.getByRole('button', { name: `Continue for ${name}`, exact: true }).click()
    await page.waitForURL(url => !url.searchParams.has('target'))
    assert.equal(new URL(page.url()).searchParams.get('utm_source'), 'return_reminder')
    if (age === 'toddler') {
      await expect(page.getByRole('heading', { name: 'Find another napkin', exact: true })).toBeVisible()
      const resumed = await read()
      assert.deepEqual(resumed.collectionAdventures.tiny.state, saved.collectionAdventures.tiny.state)
      assert.equal(resumed.sessions.length, 0)
      assert.equal(resumed.totalStars, 9)
      for (let round = 1; round < 4; round++) {
        const config = COLLECTION_ADVENTURES.tiny.rounds[round]
        const kind = config.labels[config.targets.indexOf(1)]
        const label = config.mode === 'sort' ? `${kind === 'plate' ? 'Round' : 'Square'} mat` : `Choose ${kind}`
        await page.getByRole('button', { name: label, exact: true }).click()
        await page.getByRole('button', { name: round === 3 ? /Our picnic is ready/ : /Next picture/ }).click()
      }
      await expect(page.getByRole('heading', { name: 'Our picnic is ready!', exact: true })).toBeVisible()
      const result = await read()
      assert.equal(result.sessions.length, 1)
      assert.equal(result.totalStars, 9)
      assert.equal(result.collectionAdventures.tiny.state.report.firstTryCorrect, 3)
      assert.equal(result.collectionAdventures.tiny.state.report.supportedCorrect, 1)
    } else {
      await expect(page.getByLabel('Total cost in coins')).toHaveValue('7')
      const resumed = await read()
      assert.deepEqual(resumed.marketMission.state, saved.marketMission.state)
      assert.equal(resumed.sessions.length, 0)
      assert.equal(resumed.totalStars, 9)
      const cost = marketTotals(saved.marketMission.state.counts).cost
      await page.getByLabel('Total cost in coins').fill(String(cost))
      await page.getByRole('button', { name: 'Check my answer', exact: true }).click()
      await page.getByLabel('Coins left', { exact: true }).fill(String(12 - cost))
      await page.getByRole('button', { name: 'Check my answer', exact: true }).click()
      await page.locator('.market-reasons button').first().click()
      await expect(page.getByRole('heading', { name: 'Your plan adds up.', exact: true })).toBeVisible()
      const result = await read()
      assert.equal(result.sessions.length, 1)
      assert.equal(result.totalStars, 9)
      assert.equal(result.sessions[0].firstTryCorrect, 1)
      assert.equal(result.sessions[0].supportedCorrect, 1)
    }
    const ending = await read()
    await page.goto(`${origin}/?${search}`)
    await expect(page.getByRole('button', { name: 'Choose another activity', exact: true })).toBeVisible()
    assert.equal((await read()).sessions.length, ending.sessions.length)
    await page.getByRole('button', { name: 'Choose another activity', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'What shall we try?', exact: true })).toBeVisible()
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
  console.log('PASS: real router recipient choice before child mount, own-profile/age checks, saved picnic/market work and support, one completion after resume, stale-link replay safety, Explore continuation and classroom no-switch; synthetic auth/data/voice only')
} finally { await browser.close() }
