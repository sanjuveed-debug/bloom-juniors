import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch()
const failures = []
let checked = 0
try {
  for (const [width,height] of [[320,480],[390,844],[667,375],[768,1024],[1024,768]]) {
    for (const path of ['/?app=1','/play/story','/play','/play/float','/play/shadow','/play/mix','/play/maths','/check/phonics']) {
      const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'})
      page.on('pageerror',e=>failures.push({width,height,path,error:e.message}))
      await page.route('**/*', route=>{ const url=new URL(route.request().url());return url.origin===origin&&!url.pathname.startsWith('/api/')?route.continue():route.abort() })
      await page.goto(origin+path)
      await expect(page.getByRole('heading').first()).toBeVisible()
      await page.evaluate(()=>document.fonts.ready)
      await page.evaluate(()=>window.dispatchEvent(new Event('bloom:tts-unavailable')))
      await expect(page.getByTestId('voice-unavailable')).toBeVisible()
      await page.waitForTimeout(300)
      const problems=await page.evaluate(()=>{
        const out=[]
        const notice=document.querySelector('[data-testid=voice-unavailable]')
        if(Number.parseFloat(notice.parentElement.parentElement.style.height)<notice.offsetHeight+32)out.push('Missing space for voice notice')
        if(document.documentElement.scrollWidth>innerWidth+1)out.push('horizontal overflow')
        for(const el of document.querySelectorAll('button,input:not([type=hidden]),select')) {
          if(el.disabled||!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue
          const target=['checkbox','radio'].includes(el.type)?el.closest('label')||el:el
          target.scrollIntoView({block:'center',behavior:'instant'})
          const r=target.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          if(!hit||!target.contains(hit))out.push({covered:el.getAttribute('aria-label')||el.textContent,by:hit?.outerHTML.slice(0,400),y:r.y,h:r.height})
          if(r.width<43||r.height<43)out.push({small:el.outerHTML.slice(0,200),w:r.width,h:r.height})
          const n=notice.getBoundingClientRect()
          if(!notice.contains(el)&&r.left<n.right&&r.right>n.left&&r.top<n.bottom&&r.bottom>n.top)out.push({noticeOverlaps:el.getAttribute('aria-label')||el.textContent})
        }
        return out
      })
      if(problems.length){failures.push({width,height,path,problems});await page.screenshot({path:`tmp/mobile-entry-${width}-${path.replace(/[^a-z]/g,'')}.png`})}
      checked++
      await page.close()
    }
  }
  console.log(JSON.stringify({checked,failures},null,2))
  assert.equal(failures.length,0)
}finally{await browser.close()}
