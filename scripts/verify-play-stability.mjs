// Normal-motion coordinate taps: Playwright must not scroll an unreachable target into view.
import { chromium, webkit, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const [engine='webkit',widthText='1024',heightText='768',origin='http://127.0.0.1:5176']=process.argv.slice(2)
const width=Number(widthText),height=Number(heightText)
async function writeFixture(path,content){if(await fs.readFile(path,'utf8').catch(()=>null)!==content)await fs.writeFile(path,content)}
await fs.mkdir('tmp/play-stability',{recursive:true})
await writeFixture('tmp/play-stability/index.html','<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/tmp/play-stability/fixture.jsx"></script>')
await writeFixture('tmp/play-stability/fixture.jsx',`
import React from 'react';import{createRoot}from'react-dom/client';import SoundPop from '/src/modules/SoundPop.jsx';import SyncStatusBanner from '/src/components/SyncStatusBanner.jsx';import{useProgress}from'/src/hooks/useProgress.js';import{LearningCompanionContext}from'/src/components/LearningCompanionContext.jsx';import{reportSyncError,reportSyncSuccess}from'/src/utils/syncStatus.js';import'/src/index.css';
window.failBackup=()=>reportSyncError();window.failLocal=()=>reportSyncError('This device could not save progress.',{urgent:true});window.backedUp=reportSyncSuccess;
function App(){const{progress,update}=useProgress(null);return <><SyncStatusBanner/><SoundPop avatar="rumi" progress={progress} onUpdateProgress={update} onBack={()=>{}} onAddStars={()=>{}} profileName="Explorer"/></>};createRoot(document.getElementById('root')).render(<LearningCompanionContext.Provider value="bumi"><App/></LearningCompanionContext.Provider>);
`)
const browser=await ({chromium,webkit}[engine]).launch()
let failure
try{
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block',reducedMotion:'no-preference'})
 page.setDefaultTimeout(15000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||u.pathname.startsWith('/api/'))return r.abort();if(u.pathname==='/src/hooks/useSpeech.js')return r.fulfill({contentType:'application/javascript',body:'const noop=()=>{};const speak=(text,options)=>{window.failNarration=()=>options?.onError?.()};export function useSpeech(){return {speak,stopSpeaking:noop,primeSpeech:noop,speaking:false}}'});return r.continue()})
 async function box(locator){await expect(locator).toBeVisible({timeout:30000});return locator.boundingBox()}
 async function tap(locator){await expect(locator).toBeEnabled({timeout:10000});const b=await box(locator);assert.ok(b.y>=0&&b.x>=0&&b.y+b.height<=height+1&&b.x+b.width<=width+1,`unreachable target ${await locator.getAttribute('aria-label')||await locator.textContent()}: ${JSON.stringify(b)}`);assert.ok(await locator.evaluate(el=>{const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}),'Target is unobstructed');await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)}
 async function steady(locator,before,label){for(let i=0;i<8;i++){await page.waitForTimeout(100);const after=await box(locator);for(const k of ['x','y','width','height'])assert.ok(Math.abs(after[k]-before[k])<=1,`${label} changed ${k}: ${before[k]} -> ${after[k]}`)}}
 await page.goto(origin+'/play/story');await page.evaluate(()=>document.fonts.ready)
 const stage=page.locator('.story-stage');await box(stage);const poster=await box(stage)
 await tap(page.getByRole('button',{name:/Play the story/}));await steady(stage,poster,'Story start')
 await page.screenshot({path:`tmp/play-stability/${engine}-${width}-story.png`})
 const next=page.locator('.story-next button');const nextPlace=await box(next)
 await page.evaluate(()=>window.failNarration?.());await expect(page.locator('.story-voice-error')).toBeVisible();await steady(next,nextPlace,'Narration failure');assert.equal(await page.locator('.story-transcript').getAttribute('open'),null)
 await tap(page.getByRole('button',{name:'Pause story'}));await steady(stage,poster,'Story pause')
 await tap(page.getByRole('button',{name:/Continue & play/}));await steady(stage,poster,'Story resume')
 for(let beat=0;beat<8;beat++){
  const current=await box(next)
  if(beat===2)await tap(page.getByRole('button',{name:'Bigger',exact:true}))
  if(beat===3)await tap(page.getByRole('button',{name:/Move closer/}))
  if(beat===5)await tap(page.getByRole('button',{name:/Move farther away/}))
  if(beat===6)await tap(page.getByRole('button',{name:'Switch off the torch',exact:true}))
  await steady(next,current,'Story interaction')
  await tap(next)
  if(beat<7){await steady(stage,poster,`Story scene ${beat+1}`);await steady(next,nextPlace,`Next scene control ${beat+1}`)}
 }
 await expect(page.getByRole('button',{name:'Finish for now',exact:true})).toBeVisible()
 console.log(`PASS ${engine} ${width}x${height}: whole story, pause/resume, audio failure; stage and Next stay within 1px, all play controls tapped without scrolling`)
 await page.goto(origin+'/tmp/play-stability/index.html');await tap(page.getByRole('button',{name:/Sound Buttons/}));await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300)
 const track=page.getByTestId('blend-sound-track');const trackPlace=await box(track)
 for(let round=0;round<6;round++){
  console.log(`Checking phonics word ${round+1}, ${engine} ${width}x${height}`)
  await expect(page.getByText(`Word ${round+1}/6`,{exact:true})).toBeVisible({timeout:10000})
  await steady(track,trackPlace,'Next word')
  const tiles=page.locator('[data-testid^="blend-sound-tile-"]')
  for(let i=0;i<await tiles.count();i++){await tap(tiles.nth(i));await steady(track,trackPlace,'Sound press')}
  await tap(page.getByTestId('blend-sounds-button'));await page.locator('[data-blend-option]').first().waitFor({timeout:10000})
  const target=(await page.locator('.blend-instruction').innerText()).match(/Which picture is "([^"]+)"/)[1]
  const correct=page.getByRole('button',{name:`Picture ${target}`,exact:true}),place=await box(correct)
  await steady(track,trackPlace,'Picture arrival')
  if(round===0){
   await page.evaluate(()=>window.failBackup());await steady(correct,place,'Backup failure')
   await page.getByTestId('sync-status').getByRole('button',{name:'Close'}).dispatchEvent('click');await page.evaluate(()=>{for(let i=0;i<30;i++)window.failBackup()});await steady(correct,place,'Backup dismissed')
   await page.evaluate(()=>window.failLocal());await expect(page.getByRole('alert')).toContainText('could not save');await steady(correct,place,'Urgent save failure');await page.evaluate(()=>window.backedUp());await steady(correct,place,'Backup recovered')
   await tap(page.locator(`[data-blend-option]:not([data-blend-option="${target}"])`).first());await steady(correct,place,'Wrong answer');await expect(correct).toBeEnabled({timeout:10000});await steady(correct,place,'Retry')
  }
  await tap(correct)
 }
 await expect(page.getByText(/You blended 6 words|Blending Champion/i).first()).toBeVisible({timeout:10000})
 assert.deepEqual(errors,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await page.screenshot({path:`tmp/play-stability/${engine}-${width}-completion.png`})
 console.log(`PASS ${engine} ${width}x${height}: six phonics words, wrong answer/retry and save failures/recovery; controls stay within 1px; no horizontal overflow or page errors`)
}catch(e){failure=e;console.error(e)}finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,5000))]);process.exit(failure?1:0)}
