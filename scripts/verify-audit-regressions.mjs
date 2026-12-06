import { chromium, webkit, expect as baseExpect } from '@playwright/test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const engine=process.argv[2]||'webkit',width=Number(process.argv[3]||1024),height=Number(process.argv[4]||768)
const origin=process.argv[5]||'http://127.0.0.1:5176',out='tmp/qa-fixes-20261206'
await fs.mkdir(out,{recursive:true})
const browser=await(engine==='webkit'?webkit:chromium).launch()
const expect=baseExpect.configure({timeout:30000})
let failure
try{
 for(const[path,selector]of [['float','.float-predictions button'],['shadow','.shadow-predictions button'],['mix','.mix-predictions button'],['story','.story-start-actions button']]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[];page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',route=>{const u=new URL(route.request().url());return u.origin===origin&&!u.pathname.startsWith('/api/')?route.continue():route.abort()})
  await page.goto(origin+'/play/'+path,{waitUntil:'domcontentloaded'})
  const buttons=page.locator(selector);await expect(buttons).toHaveCount(2);await expect(buttons.first()).toBeVisible()
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300)
  const bounds=await buttons.evaluateAll(items=>items.map(b=>{const r=b.getBoundingClientRect();return {text:b.textContent.trim(),top:r.top,bottom:r.bottom,left:r.left,right:r.right}}))
  for(const b of bounds)assert.ok(b.top>=0&&b.bottom<=height&&b.left>=0&&b.right<=width,`${engine} ${width}x${height} ${path}: ${JSON.stringify(b)}`)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,path+' overflow')
  if(path==='float'){
   await page.evaluate(()=>window.dispatchEvent(new CustomEvent('bloom:tts-unavailable')))
   const notice=page.getByTestId('voice-unavailable');await expect(notice).toBeVisible()
   assert.equal(await notice.evaluate(el=>getComputedStyle(el).position),'static')
   await page.getByRole('button',{name:'Close voice message'}).click()
   await page.evaluate(()=>{for(let i=0;i<30;i++)window.dispatchEvent(new CustomEvent('bloom:tts-unavailable'))})
   await expect(notice).toHaveCount(0)
   await page.reload({waitUntil:'domcontentloaded'});await expect(buttons.first()).toBeVisible()
   await page.evaluate(()=>window.dispatchEvent(new CustomEvent('bloom:tts-unavailable')));await expect(notice).toHaveCount(0)
   await buttons.first().click();await expect(page.getByRole('button',{name:'Put the object in the water'})).toBeEnabled()
   await page.getByRole('button',{name:'Put the object in the water'}).click();await expect(page.locator('.float-next')).toBeEnabled()
  }
  await page.screenshot({path:`${out}/${engine}-${width}x${height}-${path}.png`})
  assert.deepEqual(errors,[]);await page.close();console.log(`PASS ${engine} ${width}x${height} ${path}: both actions fit before scrolling; no overflow or page errors`)
 }
}catch(error){failure=error;console.error(error)}finally{
 await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,5000))])
 process.exit(failure?1:0)
}
