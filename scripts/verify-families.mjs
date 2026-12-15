import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const base = process.argv[2] || 'http://127.0.0.1:25731'
for (const engine of [chromium,webkit]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({ viewport:{width:375,height:812},isMobile:true,serviceWorkers:'block' })
    await page.goto(base + '/?source=pwa')
    await page.getByText('What would you like to do?').waitFor()
    assert.equal(await page.locator('.bloom-world').count(),2)
    await page.goto(base)
    await page.locator('.front-player button').click()
    await page.waitForFunction(()=>document.querySelector('audio')?.currentTime > .15)
    await page.locator('.front-player button').click()
    for (const [width,height] of [[320,568],[568,320],[768,1024],[1024,768],[1366,768]]) {
      await page.setViewportSize({width,height})
      assert.ok(await page.evaluate(()=>{
        const targets = [...document.querySelectorAll('.front-sky nav a,.front-player button')]
        const boxes = targets.map(t=>t.getBoundingClientRect())
        return boxes.length === 3 && boxes.every((b,i)=>b.left>=0 && b.right<=innerWidth && b.bottom<=innerHeight &&
          boxes.every((a,j)=>i===j || a.right<=b.left || a.left>=b.right || a.top>=b.bottom || a.bottom<=b.top))
      }), 'Home buttons should fit at '+width+'x'+height)
    }
    await page.locator('a[href="/families"]').click()
    const shelf = page.locator('.family-shelf')
    await shelf.locator('.family-book').first().waitFor()
    assert.equal(await shelf.locator('.family-book').count(),4)
    assert.equal(await shelf.locator('.family-category').count(),4)
    await shelf.scrollIntoViewIfNeeded()
    await shelf.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())))
    await shelf.locator('.family-book').first().click()
    await page.locator('.moon-play').waitFor()
    assert.equal(new URL(page.url()).searchParams.get('story'),'butter')
    await page.goto(base+'/families')
    await shelf.locator('.family-category').first().click()
    await page.locator('.bedtime-books a').first().waitFor()
    assert.equal(new URL(page.url()).searchParams.get('shelf'),'Traditional tales')
    await page.goto(base+'/families')
    await shelf.locator('.family-library').click()
    await page.locator('.bedtime-books a').first().waitFor()
    assert.equal(await page.locator('.bedtime-books a').count(),36)
    await page.goto(base+'/families')
    for (const [width,height] of [[1280,800],[844,390],[320,568],[375,812]]) {
      await page.setViewportSize({width,height})
      await page.locator('.family-night img').evaluate(img => img.decode())
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    }
    for (const [theme,id,game] of [['Space','kalpana','orbit'],['Shadows','socks','shadow'],['Water','boat','float']]) {
      await page.getByRole('button',{name:theme}).click()
      await page.locator('.family-listen').click()
      await page.waitForFunction(()=>document.querySelector('audio')?.currentTime > .15)
      await page.locator('.family-listen').click()
      assert.ok(await page.locator('audio').evaluate(a=>a.paused))
      assert.equal(await page.locator('.family-night a').getAttribute('href'),'/stories?story='+id)
      await page.locator('.family-day a').click()
      await page.waitForURL('**/play/'+game)
      await page.locator('button').first().waitFor()
      await page.goto(base+'/families')
    }
    await page.locator('.family-night a').click()
    await page.locator('.moon-play').waitFor()
    console.log(engine.name(),'family page, audio, games, story and PWA entry passed')
  } finally { await browser.close() }
}
