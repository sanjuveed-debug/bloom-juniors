import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const library = JSON.parse(readFileSync('src/pages/bedtime-library.json', 'utf8'))
const base = process.argv[2] || 'http://127.0.0.1:25714'
async function verify(engine, width, height) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({ viewport: { width, height } })
    page.setDefaultTimeout(30000)
    await page.goto(base + '/stories', { waitUntil: 'domcontentloaded' })
    const links = page.locator('.bedtime-books a')
    await links.first().waitFor()
    assert.equal(await links.count(), library.length)
    const urls = await links.evaluateAll(items => items.map(item => item.href))
    for (const story of library) {
      const url = urls.find(href => new URL(href).searchParams.get('story') === story.id)
      assert.ok(url, story.id)
      await page.goto(url, { waitUntil: 'domcontentloaded' })
      const play = page.locator('.moon-controls .moon-play')
      await play.click()
      await page.waitForFunction(() => document.querySelector('audio')?.currentTime > 0.1)
      await play.click()
      const audio = page.locator('audio')
      const seconds = await audio.evaluate(a => a.duration)
      assert.ok(seconds >= 420, story.id)
      assert.ok(Math.abs(seconds - story.duration) < 1.1, story.id)
      const button = await play.boundingBox()
      assert.ok(button.y + button.height <= height)
      const caption = page.locator('.moon-caption p')
      for (const i of [0, story.speakers.indexOf('Bumi'), story.speakers.indexOf('Nani'),
        story.words.indexOf(story.words.reduce((a,b) => a.length > b.length ? a : b)), story.words.length - 1]) {
        await audio.evaluate((a,t) => { a.currentTime = t }, story.starts[i] + 0.25)
        await page.waitForFunction(line => document.querySelector('.moon-caption p')?.textContent.includes(line), story.words[i])
        assert.equal(await caption.locator('strong').textContent(), story.speakers[i])
        assert.equal((await play.boundingBox()).y, button.y)
        assert.ok((await caption.boundingBox()).y >= 0)
        if (story.speakers[i] === 'Narrator') assert.equal(await page.locator('.moon-mouth').count(), 0)
      }
      await page.waitForFunction(() => [...document.images].every(i => i.naturalWidth && i.src.endsWith('.webp')))
      console.log(width, story.id, 'OK')
    }
  } finally {
    await browser.close()
  }
}
await Promise.all([verify(chromium, 320, 568), verify(webkit, 1024, 768)])
