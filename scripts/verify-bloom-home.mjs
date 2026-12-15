import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:25714'
for (const [engine, sizes] of [[chromium, [[1366,768],[390,844],[320,568],[568,320],[768,1024],[844,390]]], [webkit, [[1024,768],[375,667]]]]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({serviceWorkers:'block'})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const visit = path => page.goto(origin + path, {waitUntil:'domcontentloaded'})
    await visit('/')
    const cards = page.locator('.bloom-world')
    await cards.first().waitFor()
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i=>i.decode())) })
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height})
      await page.screenshot({path:'../home-'+width+'.jpg',quality:86})
      assert.equal(await cards.count(),2)
      for (const a of await cards.all()) {
        const box = await a.boundingBox()
        assert.ok(box.y>=0 && box.y+box.height<=height, JSON.stringify({width,height,box}))
        assert.ok(await a.evaluate(el => {const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}))
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    }
    await page.locator('.world-stories').click()
    await page.locator('.bedtime-books a').first().waitFor()
    await page.locator('.bedtime-shelf header a').click()
    await page.locator('.world-learning').click()
    await page.waitForURL('**/learning')
    await page.locator('#world-title').waitFor()
    await page.screenshot({path:'../learn-'+engine.name()+'.jpg'})
    const menu = page.locator('.public-mobile-menu summary')
    if (await menu.isVisible()) await menu.click()
    await page.getByRole('link',{name:'The adventures',exact:true}).click()
    await page.locator('.public-adventure').first().waitFor()
    assert.equal(new URL(page.url()).hash,'#adventures')
    await page.locator('.public-brand').click()
    await cards.first().waitFor()
    await page.evaluate(()=>localStorage.setItem('eduapp_progress_hub_test','{}'))
    await visit('/?source=pwa')
    await cards.first().waitFor()
    await page.locator('.world-stories').click()
    await page.locator('.bedtime-books a').first().waitFor()
    assert.equal(await page.evaluate(()=>localStorage.getItem('eduapp_progress_hub_test')),'{}')
    await visit('/learning')
    await page.locator('input').first().waitFor({state:'attached'})
    assert.equal(await cards.count(),0)
    assert.deepEqual(errors,[])
    console.log(engine.name(), 'module navigation and saved-device entry passed')
  } finally {await browser.close()}
}
