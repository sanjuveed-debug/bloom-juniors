import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { resolve, sep, extname } from 'node:path'
import assert from 'node:assert/strict'

// Exercise the production worker with a newer HTML response and an older
// install that still handles navigations from its saved shell.
const dist = resolve('dist')
const legacyWorker = `
self.addEventListener('fetch', e => {
  const path = new URL(e.request.url).pathname
  if (e.request.mode === 'navigate' && !path.startsWith('/blog/') && !path.startsWith('/api/')) {
    e.respondWith(new Response('<p>Saved shelf 1:37</p>', {headers:{'content-type':'text/html'}}))
  }
})`
let legacy = true
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  const file = resolve(dist, '.' + path)
  if (!file.startsWith(dist + sep)) return res.writeHead(404).end()
  const type = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.mp3':'audio/mpeg'}[extname(path)]
  res.setHeader('Cache-Control','no-store')
  if (legacy && path === '/sw.js') return res.writeHead(200,{'Content-Type':'text/javascript'}).end(legacyWorker)
  if (path === '/setup') return res.writeHead(200,{'Content-Type':'text/html'}).end('setup')
  if (existsSync(file) && statSync(file).isFile()) {
    return res.writeHead(200,{'Content-Type':type || 'application/octet-stream'}).end(readFileSync(file))
  }
  const html = readFileSync(resolve(dist,'index.html'),'utf8').replace('<head>', '<head><meta name="fresh-story" content="1">')
  res.writeHead(200,{'Content-Type':'text/html'}).end(html)
})
await new Promise(done => server.listen(0,'127.0.0.1',done))
const base = 'http://127.0.0.1:' + server.address().port
const browser = await chromium.launch()
try {
  for (const old of [true,false]) {
    legacy = old
    const ctx = await browser.newContext()
    const page = await ctx.newPage()
    await page.goto(base + '/setup')
    await page.evaluate(async () => {
      await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready
    })
    await page.goto(base + '/stories?shelf=New')
    if (old) {
      await page.getByText('Saved shelf 1:37').waitFor()
      await page.goto(base + '/blog/stories/?shelf=New')
    }
    await page.locator('.bedtime-books a').first().waitFor()
    assert.equal(await page.locator('.bedtime-books a').count(),JSON.parse(readFileSync('src/pages/bedtime-library.json','utf8')).filter(b => b.isNew).length)
    assert.equal(await page.locator('meta[name=fresh-story]').count(),1)
    await page.getByRole('link',{name:'Real lives',exact:true}).click()
    await page.locator('a[href*="story=kalpana"]').click()
    await page.waitForFunction(() => document.querySelector('audio')?.duration > 580)
    assert.equal(new URL(page.url()).pathname, old ? '/blog/stories/' : '/stories')
    if (!old) {
      await ctx.setOffline(true)
      await page.goto(base + '/stories?shelf=New')
      await page.locator('.bedtime-books a').first().waitFor()
      assert.equal(await page.locator('meta[name=fresh-story]').count(),0)
      assert.equal(await page.locator('.bedtime-books a').count(),JSON.parse(readFileSync('src/pages/bedtime-library.json','utf8')).filter(b => b.isNew).length)
    }
    console.log(old ? 'Legacy saved shelf reproduced and bypassed' : 'Fresh online shelf and saved offline fallback passed')
    await ctx.close()
  }
} finally {
  await browser.close()
  server.close()
}
