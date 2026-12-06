import { activityButton } from './activity-page.mjs'
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { applyStoryAdventure } from '../src/utils/storyAdventure.js'
const origin=process.argv[2]||'http://127.0.0.1:5176'
const browser=await chromium.launch()
const cases=[['toddler','Letter Tree','tiny-alphabet'],['early','My Body','anatomy'],['early','Planet World','planets'],['junior','Reading','junior-reading'],['junior','Spelling','junior-spelling'],['junior','Times Tables','junior-timestables']]
try{
  for(const[age,label,module]of cases){
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.origin!==origin||url.pathname.startsWith('/api/'))return route.abort()
      if(url.pathname==='/src/hooks/useSpeech.js')return route.fulfill({contentType:'application/javascript',body:'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}'})
      return route.continue()
    })
    const fixture=`${origin}/test-${age==='toddler'?'tiny':age==='early'?'picnic':'market'}-profile.html`
    if(module==='junior-timestables')await page.addInitScript(()=>localStorage.setItem('yaagvi_progress_v1',JSON.stringify({avatar:'yaagvi',ks2Avatar:'axel',learningHistory:Object.fromEntries(Array.from({length:10},(_,i)=>[`junior-timestables:2x${i+1}`,{seenAt:1,answeredAt:1,firstTry:true}]))})))
    await page.goto(fixture)
    const open=async()=>{
      await page.getByRole('button',{name:age==='junior'?/^Explore all subjects/:'Explore',exact:age!=='junior'}).click()
      if(age==='early')await page.getByRole('button',{name:/^All Bloom activities/}).click()
      await (await activityButton(page,`Play ${label}`)).click()
      if(module==='anatomy')await page.getByRole('button',{name:/Quiz/}).click()
      if(module==='planets'){await page.getByRole('button',{name:/Mercury/}).first().click();await page.getByRole('button',{name:/Quiz Me/}).click()}
      if(module==='junior-spelling')await page.getByRole('button',{name:/Year 3-4/}).click()
      if(module==='junior-reading')await page.locator('button').filter({has:page.locator('p.font-bubble.text-white.text-lg')}).first().click()
      if(module==='junior-timestables')await page.getByRole('button',{name:'2×',exact:true}).click()
    }
    const history=()=>page.evaluate(prefix=>Object.keys(JSON.parse(localStorage.getItem('yaagvi_progress_v1')||'{}').learningHistory||{}).filter(key=>key.startsWith(prefix+':')),module)
    if(module==='junior-timestables'){
      await open()
      if(await page.getByTestId('question-freshness').textContent()!=='Practice what you know')console.log('Practice fixture history:',await history())
      await expect(page.getByTestId('question-freshness')).toHaveText('Practice what you know')
      assert.deepEqual(errors,[]);await page.close();console.log('PASS Times Tables: exhausted content is explicitly labelled practice');continue
    }
    await open()
    await expect.poll(async()=>(await history()).length).toBe(1)
    const first=(await history())[0]
    await page.locator('.adventure-frame-nav').getByRole('button',{name:'Home',exact:true}).click()
    await page.reload()
    await expect(page.locator('.bloom-trail-start')).toBeVisible()
    assert.ok((await history()).includes(first),'Exposure survives leaving without a completion and reloading')
    await open()
    await expect.poll(async()=>(await history()).length).toBe(2)
    assert.equal((await history()).filter(key=>key!==first).length,1,'A different item is presented on return')
    assert.deepEqual(errors,[])
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)
    await page.close()
    console.log(`PASS ${label}: exposure saved before completion, different item after reload`)
  }
  const page=await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce',serviceWorkers:'block'})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin!==origin||url.pathname.startsWith('/api/'))return route.abort();if(url.pathname==='/src/hooks/useSpeech.js')return route.fulfill({contentType:'application/javascript',body:'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,speaking:false}}'});return route.continue()})
  await page.goto(`${origin}/test-picnic-profile.html`);await expect(page.locator('.bloom-trail-start')).toBeVisible()
  let completed=applyStoryAdventure({},{type:'START',mode:'watch'},1000)
  for(let i=0;i<8;i++)completed=applyStoryAdventure(completed,{type:'NEXT'},1001+i)
  await page.evaluate(story=>{const p=JSON.parse(localStorage.getItem('yaagvi_progress_v1'));p.storyAdventure=story;localStorage.setItem('yaagvi_progress_v1',JSON.stringify(p))},completed.storyAdventure)
  await page.reload();await expect(page.locator('.bloom-trail-start')).toBeVisible()
  await page.getByRole('button',{name:'Explore',exact:true}).click();await page.getByRole('button',{name:/^All Bloom activities/}).click();await (await activityButton(page,'Play Story Room')).click()
  await expect(page.getByRole('heading',{name:'Story Room',exact:true})).toBeVisible()
  await expect(page.getByRole('button',{name:'Read Bumi’s shadow story again',exact:true})).toBeVisible()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)
  await page.getByRole('button',{name:'Back to adventures',exact:true}).click();await expect(page.locator('.bloom-trail-start')).toBeVisible()
  assert.deepEqual(errors,[]);await page.close();console.log('PASS Story Room: finished Bumi story opens the wider library, with explicit replay and one-step Home')
  console.log('PASS: actual Tiny, Early and Junior routers remember seen questions/passages without requiring a completed game. API/provider traffic blocked; no accounts created.')
}finally{await browser.close()}
