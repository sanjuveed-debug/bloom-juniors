import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const books = JSON.parse(readFileSync('src/pages/bedtime-library.json', 'utf8'))
const base = process.argv[2] || 'http://127.0.0.1:25714/stories'
for (const [engine, width, height] of [[chromium,320,568],[webkit,1024,768]]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({viewport:{width,height}})
    page.setDefaultTimeout(45000)
    const visit = suffix => page.goto(base + suffix, {waitUntil:'domcontentloaded'})
    await visit('?shelf=New')
    const links = page.locator('.bedtime-books a')
    await links.first().waitFor()
    assert.equal(await links.count(), books.filter(b => b.isNew).length)
    await page.getByRole('link',{name:'Real lives',exact:true}).click()
    await links.first().waitFor()
    assert.equal(await links.count(), books.filter(b => b.category === 'Real lives').length)
    await page.locator('.bedtime-books a[href*="story=kalpana"]').click()
    const play = page.locator('.moon-play')
    const auto = page.locator('.story-auto')
    const media = page.locator('audio')
    const waitPlaying = id => page.waitForFunction(id => {
      const a = document.querySelector('audio')
      return new URL(location.href).searchParams.get('story') === id && a?.src.includes('/' + id + '-') && a.currentTime > .1 && !a.paused
    }, id)
    const finish = () => media.evaluate(a => { a.currentTime = a.duration - .38 })
    assert.equal(await auto.getAttribute('aria-pressed'), 'true')
    await play.click()
    await waitPlaying('kalpana')
    await finish()
    await waitPlaying('rakesh')
    assert.match(await page.title(), /Rakesh/)
    assert.equal(await page.locator('.story-queue button').getAttribute('aria-label'), 'Play next: ' + books.find(b => b.id === 'bachendri').title)
    await auto.click()
    await finish()
    await page.waitForFunction(() => document.querySelector('audio').ended)
    assert.equal(new URL(page.url()).searchParams.get('story'), 'rakesh')
    await page.locator('.story-queue button').click()
    await waitPlaying('bachendri')
    await page.locator('header a').click()
    await links.first().waitFor()
    assert.equal(new URL(page.url()).searchParams.get('shelf'), 'Real lives')
    await visit('?story=socks')
    assert.equal(await auto.getAttribute('aria-pressed'), 'false')
    await auto.click()
    await play.click()
    await waitPlaying('socks')
    const originals = books.filter(b => b.category === 'Bumi originals')
    for (const b of originals.slice(1)) {
      await finish()
      await waitPlaying(b.id)
    }
    await finish()
    await page.waitForFunction(() => document.querySelector('audio').ended)
    assert.equal(await page.locator('.story-queue button').count(), 0)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width)
    console.log(width, 'category playback, single-story mode, manual next and automatic stop passed')
  } finally { await browser.close() }
}
