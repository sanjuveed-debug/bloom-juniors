import {chromium,expect} from '@playwright/test'
import {mkdir} from 'node:fs/promises'
await mkdir('tmp/landing-redesign',{recursive:true})
const browser=await chromium.launch({headless:true})
const origin=process.argv[2]||'http://127.0.0.1:5176'
try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 await page.route('**/*',r=>{const u=new URL(r.request().url());return u.origin!==origin||u.pathname.startsWith('/api/')?r.abort():r.continue()})
 await page.goto(origin)
 const play=page.getByRole('link',{name:/Play a free story/})
 await expect(play).toHaveAttribute('href','/play/story',{timeout:30000});await play.click()
 await expect(page.getByRole('button',{name:/Play the story/})).toBeVisible({timeout:30000})
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'tmp/landing-redesign/guest-start-mobile.png',fullPage:true})
 console.log('PASS: fresh public landing CTA opens playable /play/story without authentication.')
}finally{await browser.close()}
