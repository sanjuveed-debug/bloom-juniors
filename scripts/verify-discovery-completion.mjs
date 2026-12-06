// Mechanical full-session checks with voice/network providers unavailable; not child observation.
import { webkit, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { FLOAT_OBJECTS } from '../src/utils/floatDiscovery.js'
import { SHADOW_ROUNDS } from '../src/utils/shadowDiscovery.js'
import { MIX_ROUNDS } from '../src/utils/mixingLab.js'
const origin=process.argv[2]||'http://127.0.0.1:5188'
const browser=await webkit.launch()
let failure
try{
 for(const kind of ['float','shadow','mix','story']){
  const page=await browser.newPage({viewport:{width:1024,height:768},serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[];page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',route=>{const u=new URL(route.request().url());return u.origin===origin&&!u.pathname.startsWith('/api/')?route.continue():route.abort()})
  await page.goto(origin+'/play/'+kind,{waitUntil:'domcontentloaded'})
  if(kind==='float')for(const _ of FLOAT_OBJECTS){
   await page.locator('.float-predictions button').first().click()
   await page.getByRole('button',{name:'Put the object in the water'}).click()
   await page.locator('.float-next').click()
  }
  if(kind==='shadow')for(const round of SHADOW_ROUNDS){
   await page.locator('.shadow-predictions button').first().click()
   await page.getByRole('button',{name:new RegExp(round.action)}).click()
   await page.locator('.shadow-actions .shadow-primary').click()
  }
  if(kind==='mix')for(const round of MIX_ROUNDS){
   await page.locator('.mix-predictions button').first().click()
   await page.getByRole('button',{name:round.action,exact:false}).click()
   await page.getByRole('button',{name:/Next experiment|See our mixing journal/}).click()
  }
  if(kind==='story'){
   await page.getByRole('button',{name:/Play the story/}).click()
   for(let beat=0;beat<8;beat++){
    if(beat===2)await page.getByRole('button',{name:'Bigger',exact:true}).click()
    if(beat===3)await page.getByRole('button',{name:/Move closer/}).click()
    if(beat===5)await page.getByRole('button',{name:/Move farther away/}).click()
    if(beat===6)await page.getByRole('button',{name:'Switch off the torch',exact:true}).click()
    await page.locator('.story-next button').click()
   }
  }
  await expect(page.getByRole('button',{name:'Finish for now',exact:true})).toBeVisible()
  assert.deepEqual(errors,[])
  await page.close();console.log(`PASS WebKit iPad landscape: ${kind} completed through all rounds, with its ending and Finish action`)
 }
}catch(error){failure=error;console.error(error)}finally{await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,5000))]);process.exit(failure?1:0)}
