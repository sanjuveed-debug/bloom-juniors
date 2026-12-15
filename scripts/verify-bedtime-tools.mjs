import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import {createServer, get} from 'node:http'
const preview = process.argv[2] || 'http://127.0.0.1:25714'
for (const engine of [chromium, webkit].filter(e => !process.argv[3] || process.argv[3] === e.name())) {
  let offline = false
  // Cut the connection at the origin, including requests from service workers.
  const server = createServer((req,res) => {
    if (offline) return req.socket.destroy()
    get(preview + req.url, {headers:req.headers}, upstream => {
      res.writeHead(upstream.statusCode,upstream.headers)
      upstream.pipe(res)
    }).on('error', () => res.destroy())
  })
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  const browser = await engine.launch()
  const ctx = await browser.newContext({viewport:{width:375,height:667}, isMobile:true, hasTouch:true})
  let p = await ctx.newPage()
  const click = selector => p.locator(selector).first().click()
  const button = name => p.getByRole('button', {name}).click()
  const shelf = name => p.getByRole('link',{name,exact:true}).click()
  const settings = () => button('Story settings')
  const playing = () => p.waitForFunction(() => {
    const a = document.querySelector('audio')
    return a && !a.paused && a.currentTime > 0.1
  })
  const errors = []
  ctx.on('page', page => page.on('pageerror', e => errors.push(e.message)))
  p.on('pageerror', e => errors.push(e.message))
  try {
    await p.goto(origin)
    await click('.world-learning')
    await p.waitForURL('**/learning')
    await p.locator('main, h1').first().waitFor()
    await p.goto(origin)
    await click('.world-stories')
    await shelf('Discovery')
    await click('a[href="/play/orbit"]')
    await button('Go sideways')
    await p.getByText(/That’s an orbit/).waitFor()
    await click('a[href*="Discovery"]')
    await click('.bedtime-books a[href*="kalpana"]')
    await click('.moon-play')
    await playing()
    await settings()
    await button('Favourite')
    await button('0.9×')
    await button('Stop after story')
    await button('Done')
    await p.locator('audio').evaluate(a => { a.currentTime = a.duration - .7 })
    await p.waitForFunction(() => document.querySelector('audio').ended)
    assert.match(p.url(), /kalpana/)
    await click('header a')
    await shelf('Favourites')
    await click('.bedtime-books a[href*="kalpana"]')
    await click('.moon-play')
    await playing()
    assert.equal(await p.locator('audio').evaluate(a => a.playbackRate), .9)
    await settings()
    await button('5 min')
    await p.evaluate(() => { const now = Date.now; Date.now = () => now() + 301000 })
    await p.waitForFunction(() => document.querySelector('audio').paused)
    console.log(engine.name(), 'home, learning, orbit, favourite, speed and both timer modes OK')
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
    await p.reload()
    await p.waitForFunction(() => !!navigator.serviceWorker.controller)
    await settings()
    await button('Download for offline')
    await p.getByRole('button',{name:'Remove download'}).waitFor()
    await p.goto(origin + '/stories?story=rakesh')
    await settings()
    await button('Download for offline')
    await p.getByRole('button',{name:'Remove download'}).waitFor()
    await p.close()
    offline = true
    p = await ctx.newPage()
    await p.goto(origin + '/stories?shelf=Downloads')
    await click('.bedtime-books a[href*="kalpana"]')
    await p.locator('audio').waitFor({state:'attached'})
    const range = await p.evaluate(async () => {
      const cache = await caches.open('bloom-story-downloads-v1')
      const request = (await cache.keys()).find(key => key.url.endsWith('.mp3'))
      const part = await fetch(request.url, {headers:{Range:'bytes=1024-2047'}})
      return [part.status, (await part.arrayBuffer()).byteLength]
    })
    assert.deepEqual(range, [206, 1024])
    console.log(engine.name(), 'offline byte range OK')
    await click('.moon-play')
    await playing()
    await p.locator('audio').evaluate(a => { a.currentTime = 350 })
    await p.waitForFunction(() => {
      const a = document.querySelector('audio')
      return !a.paused && !a.seeking && a.currentTime > 350.2
    })
    assert.ok(await p.locator('.moon-art img').evaluateAll(images => images.length === 8 && images.every(i => i.naturalWidth)))
    await settings()
    await button('Stop after story')
    await button('Timer off')
    await button('Done')
    const finish = () => p.locator('audio').evaluate(a => { a.currentTime = a.duration - .5 })
    await finish()
    await p.waitForFunction(() => location.search.includes('rakesh') && document.querySelector('audio').currentTime > .4)
    if (await p.evaluate(() => !!navigator.mediaSession?.metadata)) {
      assert.match(await p.evaluate(() => navigator.mediaSession.metadata.title), /Rakesh/)
    }
    await finish()
    await p.waitForFunction(() => document.querySelector('audio').ended)
    await settings()
    await button('Remove download')
    await p.getByRole('button',{name:'Download for offline'}).waitFor()
    await button('Done')
    await click('header a')
    await p.locator('.bedtime-books a[href*="kalpana"]').waitFor()
    assert.equal(await p.locator('.bedtime-books a').count(), 1)
    assert.deepEqual(errors, [])
    console.log(engine.name(), 'cold offline replay, seeking, art, timer cancellation, queue and deletion OK')
  } catch (e) {
    console.error(p.url(), errors, (await p.locator('body').innerText()).slice(0,350), e)
    process.exitCode = 1
  } finally { await browser.close(); server.closeAllConnections(); server.close() }
}
