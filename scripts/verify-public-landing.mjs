import { chromium, webkit, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const origin=process.argv[2]||'http://127.0.0.1:5176'
const engine=process.argv[3]||'chromium'
const browser=await ({chromium,webkit}[engine]).launch()
await fs.mkdir('tmp/landing-redesign',{recursive:true})
let failure
try{
 for(const[width,height]of engine==='webkit'?[[1024,768],[390,844]]:[[1440,1000],[1024,768],[768,1024],[844,390],[390,844],[320,568]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1100,isMobile:width<1100,serviceWorkers:'block',reducedMotion:'no-preference'})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await page.goto(origin + '/learning');const hero=page.getByRole('link',{name:'Play a free story',exact:false});await expect(hero).toBeVisible({timeout:30000});await page.evaluate(()=>document.fonts.ready)
  await expect(page.locator('.public-welcome')).toHaveCount(0)
  assert.equal(await page.locator('.bloom-public').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(251, 245, 229)','Landing owns its cream canvas instead of inheriting an older world override')
  const bounds=await hero.boundingBox();assert.ok(bounds.y>=0&&bounds.y+bounds.height<=height,`${width}: free play above fold ${JSON.stringify(bounds)}`)
  assert.ok(await hero.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),'Primary action unobstructed')
  await page.waitForTimeout(1000);const settled=await hero.boundingBox();for(const key of ['x','y','width','height'])assert.ok(Math.abs(bounds[key]-settled[key])<=1,'Hero action stays steady through preview animation')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow')
  assert.equal(await page.locator('.public-adventure').count(),6)
  assert.deepEqual(await page.locator('.public-adventure').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),['/play/story','/play/float','/play','/play/shadow','/play/maths','/play/mix'])
  assert.ok(await page.locator('.storybook-world-art').evaluate(el=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img.naturalWidth>0);img.onerror=()=>resolve(false);img.src=getComputedStyle(el).backgroundImage.slice(5,-2)})),'Storybook landscape loads')
  await expect(page.getByRole('button',{name:'Say hello to Bumi'})).toBeVisible();
  await page.evaluate(()=>window.scrollTo(0,0))
  if(width<=760){
   const menu=page.locator('.public-mobile-menu');await menu.locator('summary').click();await expect(menu.getByRole('link',{name:'For parents',exact:true})).toBeVisible();await page.keyboard.press('Escape');await expect(menu.locator('summary')).toBeFocused();assert.equal(await menu.getAttribute('open'),null)
   await menu.locator('summary').click();await menu.getByRole('link',{name:'The adventures',exact:true}).click();assert.equal(await menu.getAttribute('open'),null);await expect(page.locator('#adventures')).toBeInViewport();await page.evaluate(()=>window.scrollTo(0,0))
  }
  await page.screenshot({path:`tmp/landing-redesign/${engine}-${width}-hero.png`})
  if(width===1440||width===390)await page.screenshot({path:`tmp/landing-redesign/${engine}-${width}-full.png`,fullPage:true})
  if(width<1100)await page.touchscreen.tap(bounds.x+bounds.width/2,bounds.y+bounds.height/2)
  else await page.mouse.click(bounds.x+bounds.width/2,bounds.y+bounds.height/2)
  await expect(page.getByRole('button',{name:/Play the story/})).toBeVisible({timeout:30000});assert.equal(new URL(page.url()).pathname,'/play/story')
  assert.deepEqual(errors,[]);await page.close();console.log(`PASS ${engine} ${width}x${height}: immediate CTA, no overlap/overflow, six samples, local artwork, mobile navigation and real guest story entry`)
 }
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'})
 await page.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await page.goto(origin + '/learning');await page.locator('.public-sign-in').click();await expect(page.getByLabel('Email Address',{exact:true})).toBeVisible({timeout:30000})
 await page.goto(origin + '/learning');await page.getByRole('button',{name:'Create a family account',exact:true}).click();await expect(page.getByRole('heading',{name:'Parent Setup',exact:true})).toBeVisible({timeout:30000});assert.equal(await page.evaluate(()=>localStorage.getItem('eduapp_guardian_v1')),null)
 console.log('PASS landing sign-in and family setup entry; no account submitted or created')
}catch(e){failure=e;console.error(e)}finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,5000))]);process.exit(failure?1:0)}
