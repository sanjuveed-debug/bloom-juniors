import { chromium, expect } from '@playwright/test'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const origin=process.argv[2]||'http://127.0.0.1:5176'
const source=await fs.readFile('src/modules/SoundPop.jsx','utf8')
const words=[...source.slice(source.indexOf('const BLEND_WORDS_T0'),source.indexOf('function getBlendPool')).matchAll(/word: '([^']+)'/g)].map(match=>match[1])
await fs.writeFile('tmp/tablet-check.html','<html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/tmp/tablet-check.jsx"></script></html>')
await fs.writeFile('tmp/tablet-check.jsx',`
import React from 'react';import{createRoot}from'react-dom/client';import SoundPop from '/src/modules/SoundPop.jsx';import SyncStatusBanner from '/src/components/SyncStatusBanner.jsx';import BlendPicture,{BLEND_PICTURES}from'/src/components/BlendPicture.jsx';import FoundationPractice from '/src/modules/FoundationPractice.jsx';import{useProgress}from'/src/hooks/useProgress.js';import{reportSyncError,reportSyncSuccess}from'/src/utils/syncStatus.js';import'/src/index.css';
window.failBackup=()=>reportSyncError();window.failLocal=()=>reportSyncError('This device could not save progress.',{urgent:true});window.backedUp=reportSyncSuccess;
function App(){const{progress,update}=useProgress(null);const mode=new URLSearchParams(location.search).get('mode');return <><SyncStatusBanner/>{mode==='gallery'?<div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>{Object.keys(BLEND_PICTURES).map(word=><div key={word} data-word={word}><BlendPicture word={word}/><p>{word}</p></div>)}</div>:mode==='math'?<FoundationPractice id="number-bonds" progress={progress} update={update} onBack={()=>{}}/>:<SoundPop avatar="rumi" progress={progress} onUpdateProgress={update} onBack={()=>{}} onAddStars={()=>{}} profileName="Explorer"/>}</>};createRoot(document.getElementById('root')).render(<App/>);
`)
const browser=await chromium.launch()
try{
  for(const[width,height]of [[1024,768],[768,1024],[390,844]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block'})
    const errors=[];page.on('pageerror',error=>errors.push(error.message))
    await page.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin!==origin||url.pathname.startsWith('/api/')||/\.(woff2?|ttf)$/.test(url.pathname))return route.abort();if(url.pathname==='/src/hooks/useSpeech.js')return route.fulfill({contentType:'application/javascript',body:'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,speaking:false}}'});return route.continue()})
    await page.addInitScript(words=>{if(!localStorage.getItem('yaagvi_progress_v1'))localStorage.setItem('yaagvi_progress_v1',JSON.stringify({learningHistory:Object.fromEntries(words.filter(word=>word!=='van').map(word=>['phonics-blend:'+word,{seenAt:1}]))}))},words)
    await page.goto(origin+'/tmp/tablet-check.html?mode=gallery')
    await expect(page.getByTestId('blend-picture')).toHaveCount(32)
    const painted=await page.getByTestId('blend-picture').evaluateAll(async pictures=>{let count=0;for(const svg of pictures){const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));await img.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=100;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,100,100);const data=ctx.getImageData(0,0,100,100).data;if(data.filter((value,index)=>index%4===3&&value>0).length>100)count++}return count})
    assert.equal(painted,32,'All pictures paint without fonts or image downloads')
    if(width===1024)await page.screenshot({path:'tmp/blend-pictures-tablet.png',fullPage:true})
    await page.goto(origin+'/tmp/tablet-check.html')
    await page.getByRole('button',{name:/Sound Buttons/}).click()
    for(let i=0;i<3;i++)await page.getByTestId('blend-sound-tile-'+i).click()
    await page.getByRole('button',{name:/Blend it!/}).click()
    const van=page.getByRole('button',{name:'Picture van',exact:true})
    await expect(van).toBeVisible({timeout:10000});await expect(van.getByTestId('blend-picture')).toBeVisible();await expect(van).toContainText('van')
    await expect(page.locator('[data-blend-option]')).toHaveCount(3)
    await van.scrollIntoViewIfNeeded();await page.screenshot({path:'tmp/tablet-van-'+width+'.png'})
    await page.locator('[data-blend-option]:not([data-blend-option="van"])').first().click()
    await expect(van).toBeEnabled({timeout:8000});await van.click()
    await expect(page.getByText('Word 2/6',{exact:true})).toBeVisible({timeout:10000})
    await page.goto(origin+'/tmp/tablet-check.html?mode=math');await page.getByRole('button',{name:"Let's begin",exact:true}).click()
    await page.evaluate(()=>window.failBackup());await expect(page.getByTestId('sync-status')).toBeVisible()
    assert.equal(await page.getByTestId('sync-status').evaluate(el=>getComputedStyle(el).position),'static')
    await page.getByTestId('sync-status').getByRole('button',{name:'Close'}).click()
    await page.evaluate(()=>{for(let i=0;i<30;i++)window.failBackup()});await expect(page.getByTestId('sync-status')).toHaveCount(0)
    await page.getByRole('button',{name:'Add a counter',exact:true}).click();await expect(page.locator('.practice-counter output')).toContainText('1 added')
    await page.evaluate(()=>window.failLocal());await expect(page.getByRole('alert')).toContainText('could not save progress')
    await page.evaluate(()=>window.failBackup());await expect(page.getByRole('alert')).toContainText('could not save progress')
    await page.evaluate(()=>window.backedUp());await expect(page.getByTestId('sync-status')).toHaveCount(0)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)
    assert.deepEqual(errors,[]);await page.close();console.log('PASS '+width+'x'+height+': all 32 drawings paint, visible van selectable after retry, next round works; backup dismissal survives 30 failures, maths remains responsive, local-save alert retained')
  }
}finally{await browser.close()}
