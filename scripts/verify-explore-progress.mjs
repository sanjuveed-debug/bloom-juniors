import { chromium, webkit, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { FOUNDATION_MODULE_CATALOG } from '../src/utils/foundationRecommendations.js'
import { isFaithContentAvailable } from '../src/utils/foundationProfile.js'
const origin=process.argv[2]||'http://127.0.0.1:5176'
for(const[engine,width,height]of (process.argv[3]==='chromium'?[[chromium,320,568]]:process.argv[3]==='webkit'?[[webkit,1024,768]]:[[webkit,1024,768],[chromium,320,568]])){
 const browser=await engine.launch()
 try{for(const[age,fixture,modules]of [['toddler','tiny',['alphabet','colours','animals']],['early','picnic',['phonics','math','shapes']],['junior','market',['reading','timestables','spelling']]]){
  const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[];page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==origin||u.pathname.startsWith('/api/'))return route.abort();if(u.pathname==='/src/hooks/useSpeech.js')return route.fulfill({contentType:'application/javascript',body:'const n=()=>{};export function useSpeech(){return {speak:n,primeSpeech:n,stopSpeaking:n,speaking:false}}'});return route.continue()})
  await page.addInitScript(modules=>localStorage.setItem('yaagvi_progress_v1',JSON.stringify({sessions:modules.map((module,i)=>({module,date:100+i}))})),modules)
  await page.goto(origin+`/test-${fixture}-profile.html`,{waitUntil:'domcontentloaded',timeout:90000})
  await expect(page.getByTestId('saved-discoveries')).toContainText('3 earlier discoveries saved')
  await expect(page.locator('.bloom-trail-kicker')).toContainText('NEW MISSION TRAIL')
  const box=await page.locator('.bloom-trail-start').boundingBox();assert.ok(box.y+box.height<=height,age+' next start remains in view')
  await page.getByRole('button',{name:age==='junior'?/^Explore all subjects/:'Explore',exact:age!=='junior'}).click()
  if(age==='early'){
   await expect(page.locator('.child-library>.child-activity')).toHaveCount(6)
   await page.getByRole('button',{name:/^All Bloom activities/}).click()
  }
  const library=page.locator('.activity-library');await expect(library).toBeVisible()
  const found=[]
  for(let i=0;i<10;i++){
   const cards=library.locator('.activity-library-open'),count=await cards.count();assert.ok(count>0&&count<=6)
   found.push(...await cards.evaluateAll(items=>items.map(item=>item.getAttribute('aria-label'))))
   const more=library.getByRole('button',{name:'More pictures',exact:true});if(!await more.isEnabled())break
   await more.click();await expect(library.locator('h1')).toBeFocused()
  }
  const p=await page.evaluate(()=>JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
  const expected=['Play Bumi’s next adventures',...FOUNDATION_MODULE_CATALOG[age].filter(item=>!item.sensitive||isFaithContentAvailable(p)).map(item=>'Play '+item.label)]
  assert.deepEqual([...found].sort(),expected.sort());assert.equal(found.length,new Set(found).size)
  assert.equal(p.sessions.length,3,'Browsing does not fabricate completions')
  assert.deepEqual(errors,[]);await page.close();console.log(`PASS ${age} ${width}x${height}: saved discovery count, next action visible, six cards per page, every eligible activity reachable with keyboard focus`)
 }}finally{await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,5000))])}
}
process.exit(0)
