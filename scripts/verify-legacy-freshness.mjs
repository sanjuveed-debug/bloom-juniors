import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { FOUNDATION_MODULE_CATALOG } from '../src/utils/foundationRecommendations.js'
const origin=process.argv[2]||'http://127.0.0.1:5176'
await fs.writeFile('tmp/freshness-harness.html','<html><div id="root"></div><script type="module" src="/tmp/freshness-harness.jsx"></script></html>')
// Temporary harness mounts the real games with the same progress/update contract as their age routers.
await fs.writeFile('tmp/freshness-harness.jsx',`
import React,{useState} from 'react';import{createRoot}from'react-dom/client';
import SoundPop from '/src/modules/SoundPop.jsx';import GamesModule from '/src/ks2/modules/GamesModule.jsx';import GameArcade from '/src/modules/GameArcade.jsx';import BloomQuizShow from '/src/components/BloomQuizShow.jsx';import{THEMES}from'/src/themes.js';import'/src/index.css';
function Harness(){const[progress,setProgress]=useState(()=>JSON.parse(localStorage.getItem('freshness-test')||'{}'));const update=fn=>setProgress(p=>{const next=fn(p);localStorage.setItem('freshness-test',JSON.stringify(next));return next});const props={avatar:'rumi',profileName:'Explorer',progress,update,onUpdateProgress:update,onBack:()=>location.reload(),onAddStars:()=>{},onComplete:()=>{},onNavigate:()=>{}};const mode=new URLSearchParams(location.search).get('mode');return mode==='blend'?<SoundPop {...props}/>:mode==='junior'?<GamesModule {...props} theme={{...THEMES.rumi,bg:'#181030',card:'#302040'}} gamesUnlocked={true}/>:mode==='tiny'?<BloomQuizShow {...props} ageGroup="toddler"/>:<GameArcade {...props}/>};createRoot(document.getElementById('root')).render(<Harness/>);
`)
const browser=await chromium.launch()
const gameIds=['quiz','balloon','builder','shadow','rocket']
function dateFor(id){
  for(let day=1;day<=31;day++){
    const date=`2026-12-${String(day).padStart(2,'0')}`
    let seed=[...date].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),pool=[...gameIds]
    for(let i=pool.length-1;i>0;i--){seed=(seed*1664525+1013904223)>>>0;const j=seed%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
    if(id==='quiz'||pool.find(item=>item!=='quiz')===id)return date
  }
  throw Error('No featured date')
}
try{
  for(const [mode,label,module,extra]of [
    ['blend','Sound Buttons','phonics-blend'],['tiny','Take my seat!','quiz-toddler'],
    ['junior','Quest Dash','games-maths'],['junior','Sky Tower','games-maths'],['junior','Word Builder','games-spelling'],['junior','Memory Vault','games-maths','flip'],['junior','Bloom Brain Championship','quiz-junior','quiz'],
    ['early','Balloon Burst','arcade-balloons','balloon'],['early','Shadow Match','arcade-shadow','shadow'],['early','Rocket Count','arcade-rocket','rocket'],['early','The Big Bloom Quiz','quiz-early','quiz'],
  ]){
    const page=await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce',serviceWorkers:'block'})
    const errors=[];page.on('pageerror',e=>errors.push(e.message))
    const date=mode==='early'?dateFor(extra):'2026-12-04'
    await page.clock.install({time:new Date(date+'T12:00:00')})
    await page.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin!==origin||url.pathname.startsWith('/api/'))return route.abort();if(url.pathname==='/src/hooks/useSpeech.js')return route.fulfill({contentType:'application/javascript',body:'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}'});return route.continue()})
    await page.addInitScript(modules=>{if(!localStorage.getItem('freshness-test'))localStorage.setItem('freshness-test',JSON.stringify({sessions:modules.map(module=>({module,date:Date.now()}))}))},FOUNDATION_MODULE_CATALOG.early.map(item=>item.id))
    await page.goto(origin+'/tmp/freshness-harness.html?mode='+mode)
    if(mode==='early'){
      await page.evaluate(()=>{const p=JSON.parse(localStorage.getItem('freshness-test'));p.sessions=p.sessions.map(item=>({...item,date:Date.now()}));localStorage.setItem('freshness-test',JSON.stringify(p))})
      await page.reload()
    }
    const open=async()=>{
      try{await page.getByRole('button').filter({hasText:label}).first().click({timeout:10000})}catch(error){console.log(JSON.stringify({label,date,now:await page.evaluate(()=>new Date().toISOString()),body:(await page.locator('body').innerText()).slice(0,1600),errors}));throw error}
      if(extra==='quiz')await page.getByRole('button',{name:/contestant seat|Enter the championship/}).click()
      if(extra==='flip')await page.getByRole('button',{name:'?',exact:true}).first().click()
      await expect(page.getByTestId('question-freshness')).toBeVisible()
    }
    const history=()=>page.evaluate(module=>Object.keys(JSON.parse(localStorage.getItem('freshness-test')).learningHistory||{}).filter(key=>key.startsWith(module+':')),module)
    await open();await expect.poll(async()=>(await history()).length).toBeGreaterThan(0)
    const first=await history()
    await page.reload();await open();await expect.poll(async()=>(await history()).length).toBeGreaterThan(first.length)
    const overflow=await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left< -1)}).map(el=>({tag:el.tagName,cls:el.className?.baseVal||el.className,text:el.textContent.slice(0,55),width:el.getBoundingClientRect().width})).slice(0,12))
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)){console.log(JSON.stringify({label,overflow}));await page.screenshot({path:'tmp/legacy-overflow.png'})}
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,label+' mobile overflow')
    assert.deepEqual(errors,[])
    await page.setViewportSize({width:667,height:375});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)
    await page.screenshot({path:'tmp/legacy-'+module+'-'+label.replaceAll(' ','-')+'.png'})
    await page.close();console.log('PASS '+label+': exposure persisted before completion; return selected unseen content; 320px and landscape layouts')
  }
}finally{await browser.close()}
