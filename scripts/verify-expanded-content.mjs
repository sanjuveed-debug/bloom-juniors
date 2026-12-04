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
  for(const age of ['toddler','early','junior']){
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block',hasTouch:true,isMobile:true})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin!==origin||url.pathname.startsWith('/api/'))return route.abort();if(url.pathname==='/src/hooks/useSpeech.js')return route.fulfill({contentType:'application/javascript',body:'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}'});return route.continue()})
    const fixture=origin+'/test-'+(age==='toddler'?'tiny':age==='early'?'picnic':'market')+'-profile.html'
    await page.goto(fixture);await expect(page.locator('.bloom-trail-start')).toBeVisible()
    let completed={}
    for(const id of missionIdsFor(age).slice(0,18)){
      completed=applyMission(completed,id,{type:'START'},Date.now())
      for(let i=0;i<3;i++){
        completed=applyMission(completed,id,{type:'ANSWER',value:getBumiMission(id,completed.bumiMissions[id].level).rounds[i].answer},Date.now())
        completed=applyMission(completed,id,{type:'NEXT'},Date.now())
      }
    }
    await page.evaluate(data=>{const p=JSON.parse(localStorage.getItem('yaagvi_progress_v1'));Object.assign(p,data);localStorage.setItem('yaagvi_progress_v1',JSON.stringify(p))},completed)
    await page.reload();await expect(page.locator('.bloom-trail-start')).toContainText('The patterned crossing')
    for(const [index,id]of missionIdsFor(age).slice(18).entries()){
      await page.setViewportSize(index%3===0?{width:320,height:568}:index%3===1?{width:667,height:375}:{width:390,height:844})
      await page.locator('.bloom-trail-start').click();await page.getByRole('button',{name:'Help Bumi',exact:true}).click()
      await layout(page,id+'-start')
      if(index===0){await page.reload();await page.locator('.bloom-trail-start').click();await expect(page.getByTestId('bumi-mission')).toBeVisible();assert.equal((await stored(page)).bumiMissions[id].round,0)}
      await solve(page,id)
      await page.getByRole('button',{name:'Finish for now',exact:true}).click()
      await expect(page.locator('.bloom-trail-start')).toBeVisible()
    }
    assert.deepEqual(errors,[])
    const data=await stored(page)
    assert.equal(Object.values(data.bumiMissions).filter(state=>state.report).length,36)
    await page.close();console.log('PASS '+age+': 18 new missions completed; old reports preserved; saved-round reload; 320px, landscape and 390px controls reachable')
  }
  console.log('PASS '+checked+' new mission screen checks; no accounts or provider requests')
}finally{await browser.close()}
