import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.argv[2]||'http://127.0.0.1:5176'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,serviceWorkers:'block',reducedMotion:'no-preference'})
 await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||u.pathname.startsWith('/api/'))return r.abort();if(u.pathname==='/src/hooks/useSpeech.js')return r.fulfill({contentType:'application/javascript',body:'const n=()=>{};export function useSpeech(){return {speak:n,primeSpeech:n,stopSpeaking:n,speaking:false}}'});return r.continue()})
 await page.goto(origin+'/test-picnic-profile.html');await expect(page.locator('.child-home')).toBeVisible({timeout:30000})
 async function sample(action){
  await page.evaluate(()=>{window.navSamples=[];const until=performance.now()+1200;function frame(){const screens=[...document.querySelectorAll('div.relative.z-10.min-h-screen')];window.navSamples.push({count:screens.length,tops:screens.map(el=>el.getBoundingClientRect().top+scrollY)});if(performance.now()<until)requestAnimationFrame(frame)}requestAnimationFrame(frame)})
  await action();await page.waitForTimeout(1300)
  const samples=await page.evaluate(()=>window.navSamples);assert.ok(samples.length>5);assert.ok(samples.every(s=>s.count<=1),'Never stack the outgoing screen above the arriving screen');assert.ok(samples.every(s=>s.tops.every(top=>top<2)),'Screen is anchored to document top')
 }
 for(let visit=0;visit<2;visit++){
  await page.locator('.child-nav').getByRole('button',{name:'Explore',exact:true}).click()
  await sample(()=>page.locator('.child-activity').filter({hasText:'Will it float?'}).click())
  await expect(page.locator('.float-page')).toBeVisible()
  await sample(()=>page.getByRole('button',{name:'Back to adventures',exact:true}).click())
  await expect(page.locator('.child-home')).toBeVisible()
 }
 console.log('PASS real Early router: cold and warm activity entry/Back, normal motion, one screen at a time anchored at the top')
}finally{await browser.close()}
