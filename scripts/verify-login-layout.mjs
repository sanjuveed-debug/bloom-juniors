import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.argv[2]||'http://127.0.0.1:5176'
const browser=await chromium.launch()
let checked=0
try {
  for(const [width,height] of [[320,480],[390,844],[667,375],[768,1024],[1280,600],[1440,900],[1873,880]]) {
    for(const mode of ['pin','login']) {
      const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'})
      const errors=[]
      const outcome=value=>page.getByLabel('Callback outcome').evaluate((el,next)=>{el.value=next;el.dispatchEvent(new Event('change',{bubbles:true}))},value)
      page.on('pageerror',error=>errors.push(error.message))
      await page.route('**/*',route=>{
        const url=new URL(route.request().url())
        if(url.pathname==='/src/lib/supabase.js')return route.fulfill({contentType:'application/javascript',body:'export const isSupabaseConfigured = true; export const supabase = null;'})
        return url.origin===origin&&!url.pathname.startsWith('/api/')?route.continue():route.abort()
      })
      await page.goto(`${origin}/test-account-review.html?mode=${mode}`)
      await expect(page.getByLabel('Parent PIN',{exact:true})).toBeVisible()
      await page.addStyleTag({content:'aside[aria-label="Local account review controls"]{display:none!important}'})
      await page.evaluate(()=>document.fonts.ready)
      if(mode==='login') {
        await page.getByLabel('Email Address',{exact:true}).fill('parent@example.test')
        await page.getByLabel('Account Password',{exact:true}).fill('synthetic-password')
        assert.equal(await page.locator('details').getAttribute('open'),null)
      }
      await page.getByLabel('Parent PIN',{exact:true}).fill('1234')
      const action=page.getByRole('button',{name:mode==='pin'?'Unlock':'Log In',exact:true})
      await page.waitForTimeout(300)
      const geometry=await action.evaluate(el=>{
        const a=el.getBoundingClientRect(),p=document.querySelector('#guardian-login-pin').getBoundingClientRect()
        return {visible:a.top>=0&&a.bottom<=innerHeight,aligned:Math.abs(a.top-p.top)<1,height:a.height,width:a.width,overflow:document.documentElement.scrollWidth>innerWidth+1}
      })
      assert(geometry.visible,`${mode} ${width}x${height}: submit visible immediately after PIN entry`)
      assert(geometry.aligned&&!geometry.overflow&&geometry.height>=48&&geometry.width>=48,JSON.stringify(geometry))
      await action.click()
      assert.equal(JSON.parse(await page.locator('pre').innerText()).length,1)
      if(mode==='pin') {
        await outcome('expired')
        await action.click()
        await expect(page.getByRole('status')).toContainText('Sign in again')
        assert.equal(await page.getByLabel('Parent PIN',{exact:true}).inputValue(),'1234')
        assert.equal(await page.getByLabel('Email Address',{exact:true}).inputValue(),'parent@example.test')
        await page.getByLabel('Account Password',{exact:true}).fill('synthetic-password')
        await page.getByLabel('Parent PIN',{exact:true}).focus()
        await expect(page.getByRole('button',{name:'Log In',exact:true})).toBeInViewport()
        await outcome('reject')
        await page.getByLabel('Parent PIN',{exact:true}).press('Enter')
        await expect(page.getByRole('status').filter({hasText:'Synthetic credentials rejected'})).toBeVisible()
      } else {
        await page.getByLabel('Parent PIN',{exact:true}).fill('')
        await page.getByText('Number keypad',{exact:true}).click()
        for(const digit of ['1','2','3','4'])await page.getByRole('button',{name:digit,exact:true}).click()
        assert.equal(await page.getByLabel('Parent PIN',{exact:true}).inputValue(),'1234')
        await page.getByRole('button',{name:'⌫',exact:true}).click()
        assert.equal(await page.getByLabel('Parent PIN',{exact:true}).inputValue(),'123')
      }
      assert.deepEqual(errors,[])
      if(width===1280)await page.screenshot({path:`tmp/login-layout-${mode}.png`})
      checked++
      await page.close()
    }
  }
  console.log(`PASS: ${checked} phone/tablet/desktop login layouts; submit beside PIN and in viewport after entry; keypad, Enter, expired-session recovery and rejection work. Synthetic callbacks; external/API traffic blocked.`)
} finally {await browser.close()}
