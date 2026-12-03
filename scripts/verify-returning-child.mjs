// Real age routers with synthetic local progress. Accounts, providers and APIs blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { getBumiMission, missionIdsFor } from '../src/utils/bumiMissionContent.js'
import { applyMission } from '../src/utils/bumiMissions.js'
const origin=process.argv[2]||'http://127.0.0.1:5176'
const browser=await chromium.launch()
await fs.mkdir('tmp/returning-child',{recursive:true})
let checked=0
async function layout(page,label){
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForTimeout(200)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,`${label}: no horizontal overflow`)
  for(const button of await page.locator('[data-testid=bumi-mission] button:visible:not(:disabled)').all()){
    await button.scrollIntoViewIfNeeded()
    const box=await button.boundingBox()
    assert.ok(box.width>=43&&box.height>=43,`${label}: 44px controls`)
    assert.equal(await button.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),true,`${label}: reachable control`)
  }
  checked++
}
async function stored(page){return page.evaluate(()=>JSON.parse(localStorage.getItem('yaagvi_progress_v1')))}
async function solve(page,id){
  const progress=await stored(page),state=progress.bumiMissions[id],mission=getBumiMission(id,state.level)
  for(let index=state.round;index<3;index++){
    const round=mission.rounds[index]
    if(round.kind==='choose')await page.getByRole('button',{name:round.answer,exact:true}).click()
    else if(round.kind==='count'){
      for(let i=0;i<round.answer;i++)await page.getByRole('button',{name:'Add one object',exact:true}).click()
      await page.getByRole('button',{name:'Check my plan',exact:true}).click()
    } else {
      const sequence=round.kind==='word'?[...round.answer]:round.answer.split('|')
      for(const item of sequence)await page.getByRole('button',{name:round.kind==='word'?`Letter ${item}`:item,exact:true}).filter({visible:true}).and(page.locator(':not(:disabled)')).first().click()
      await page.getByRole('button',{name:'Check my plan',exact:true}).click()
    }
    await expect(page.getByText('You made it happen!',{exact:true})).toBeVisible()
    await layout(page,`${id}-${index}-observe`)
    await page.getByRole('button',{name:index===2?'Finish mission →':'Next challenge →',exact:true}).click()
    if(index<2)await layout(page,`${id}-${index+1}-play`)
  }
  await expect(page.getByRole('heading',{name:'Look what you worked out!',exact:true})).toBeVisible()
  assert.ok((await stored(page)).bumiMissions[id].report)
}
try{
  for(const age of ['toddler','early','junior'])for(const[width,height]of [[320,568],[390,844],[667,375],[768,1024],[1024,768]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block',hasTouch:true,isMobile:true})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.origin!==origin||url.pathname.startsWith('/api/'))return route.abort()
      if(url.pathname==='/src/hooks/useSpeech.js')return route.fulfill({contentType:'application/javascript',body:'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}'})
      return route.continue()
    })
    const fixture=`${origin}/test-${age==='toddler'?'tiny':age==='early'?'picnic':'market'}-profile.html`
    await page.goto(fixture)
    await expect(page.locator('.bloom-trail-start')).toBeVisible()
    await page.evaluate(({age})=>{
      const p=JSON.parse(localStorage.getItem('yaagvi_progress_v1')||'{}')
      p[age==='toddler'?'colours':age==='early'?'phonics':'timestables']={played:3}
      localStorage.setItem('yaagvi_progress_v1',JSON.stringify(p))
    },{age})
    await page.reload()
    const start=page.locator('.bloom-trail-start')
    await expect(start).toContainText('A bridge for Pip')
    if(height>500){const box=await start.boundingBox();assert.ok(box.y+box.height<height-60,`${age}-${width}: returning-child start fits above navigation`)}
    await start.click()
    await expect(page.getByRole('heading',{name:'A bridge for Pip',exact:true})).toBeVisible()
    if(height>500){const box=await page.getByRole('button',{name:'Help Bumi',exact:true}).boundingBox();assert.ok(box.y>=0&&box.y+box.height<height,`${age}-${width}: mission start is visible without scrolling`)}
    await page.screenshot({path:`tmp/returning-child/${age}-${width}-intro.png`})
    await page.getByRole('button',{name:'Help Bumi',exact:true}).click()
    await page.getByRole('button',{name:'Check my plan',exact:true}).click()
    await expect(page.getByText(/Let’s try another way/)).toBeVisible()
    assert.equal((await stored(page)).bumiMissions[missionIdsFor(age)[0]].round,0)
    await page.getByRole('button',{name:'Back to adventures',exact:true}).click()
    await page.reload()
    await expect(page.locator('.bloom-trail-start')).toContainText('Continue adventure')
    await page.locator('.bloom-trail-start').click()
    await expect(page.getByRole('button',{name:'Check my plan',exact:true})).toBeVisible()
    await layout(page,`${age}-${width}-resume`)
    await solve(page,missionIdsFor(age)[0])
    await page.getByRole('button',{name:'Finish for now',exact:true}).click()
    await expect(page.locator('.bloom-trail-current h3')).toHaveText('The sleepy seed')
    await page.screenshot({path:`tmp/returning-child/${age}-${width}-next.png`})
    if(width===390){
      for(const id of missionIdsFor(age).slice(1,6)){
        await page.locator('.bloom-trail-start').click()
        await page.getByRole('button',{name:'Help Bumi',exact:true}).click()
        await solve(page,id)
        await page.getByRole('button',{name:'Finish for now',exact:true}).click()
      }
      await expect(page.locator('.bloom-trail-current h3')).toHaveText('The stepping-stone stream')
      await page.locator('.bloom-trail-start').click()
      await page.getByRole('button',{name:'Help Bumi',exact:true}).click()
      assert.equal((await stored(page)).bumiMissions[missionIdsFor(age)[6]].level,2)
    }
    assert.deepEqual(errors,[])
    await page.close()
    console.log(`PASS ${age} ${width}x${height}`)
  }
  for(const age of ['toddler','early','junior']){
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'})
    const errors=[];page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin!==origin||url.pathname.startsWith('/api/'))return route.abort();if(url.pathname==='/src/hooks/useSpeech.js')return route.fulfill({contentType:'application/javascript',body:'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,speaking:false}}'});return route.continue()})
    await page.goto(`${origin}/test-${age==='toddler'?'tiny':age==='early'?'picnic':'market'}-profile.html`);await expect(page.locator('.bloom-trail-start')).toBeVisible()
    const library=async()=>{await page.getByRole('button',{name:age==='junior'?/^Explore all subjects/:'Explore',exact:age!=='junior'}).click();if(age==='early')await page.getByRole('button',{name:/^All Bloom activities/}).click();await page.getByRole('button',{name:'Play Bumi’s next adventures',exact:true}).click()}
    await library();await page.getByRole('button',{name:'Help Bumi',exact:true}).click();await solve(page,missionIdsFor(age)[0])
    await expect(page.getByRole('heading',{name:'A bridge for Pip',exact:true})).toBeVisible()
    await page.getByRole('button',{name:'Finish for now',exact:true}).click();await expect(page.locator('.bloom-trail-current h3')).toHaveText('The sleepy seed')
    let all=await stored(page),at=Date.now()
    for(const id of missionIdsFor(age).slice(1)){
      all=applyMission(all,id,{type:'START'},at++)
      for(let index=0;index<3;index++){
        const mission=getBumiMission(id,all.bumiMissions[id].level)
        all=applyMission(all,id,{type:'ANSWER',value:mission.rounds[index].answer},at++)
        all=applyMission(all,id,{type:'NEXT'},at++)
      }
    }
    await page.evaluate(p=>localStorage.setItem('yaagvi_progress_v1',JSON.stringify(p)),all);await page.reload();await expect(page.locator('.bloom-trail-current h3')).toHaveText('You explored the whole trail!')
    await library();await expect(page.getByRole('heading',{name:'Every mission explored!',exact:true})).toBeVisible()
    await expect(page.getByText(/There are no unseen missions left/)).toBeVisible();assert.deepEqual(errors,[]);await page.close();console.log(`PASS ${age}: library entry holds completion; exhausted collection is honest`)
  }
  console.log(`PASS: ${checked} mission screen checks; returning Home, real wrong-answer retry, saved-round reload, completion/next across three ages and five orientations; all six mission mechanics, evidence-based chapter progression, library entry and finite collection end. No accounts/providers called.`)
}finally{await browser.close()}
