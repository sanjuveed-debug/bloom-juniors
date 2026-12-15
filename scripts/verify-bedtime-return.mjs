import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const base = process.argv[2] || 'http://127.0.0.1:25714/stories'
for (const [engine,width,height] of [[chromium,320,568],[webkit,1024,768]]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({ viewport: { width, height } })
    await page.goto(base + '?story=kalpana', {waitUntil:'domcontentloaded'})
    const audio = page.locator('audio')
    const play = page.locator('.moon-play')
    const forward = page.getByLabel('Forward 10 seconds')
    const back = page.getByLabel('Back 10 seconds')
    await forward.click()
    await forward.click()
    await back.click()
    await page.waitForFunction(() => Math.abs(document.querySelector('audio').currentTime - 10) < 0.1)
    await play.click()
    await page.waitForFunction(() => document.querySelector('audio').currentTime > 10.15, null, {timeout:60000})
    await play.click()
    await page.locator('header a').click()
    const pick = page.locator('.bedtime-pick')
    assert.match(await pick.innerText(), /Continue from 0:1/)
    assert.ok((await pick.getAttribute('href')).includes('story=kalpana'))
    await pick.click()
    await page.waitForFunction(() => document.querySelector('audio')?.currentTime >= 10)
    assert.ok(await audio.evaluate(a => a.paused))
    await page.getByText('Start from beginning').click()
    await page.waitForFunction(() => document.querySelector('audio')?.currentTime < 0.05 && !document.querySelector('audio').seeking && document.querySelector('audio').readyState >= 1)
    await page.reload({waitUntil:'domcontentloaded'})
    await forward.waitFor()
    await page.waitForFunction(() => document.querySelector('audio')?.currentTime < 0.05 && !document.querySelector('audio').seeking && document.querySelector('audio').readyState >= 1)
    const story = JSON.parse(readFileSync('src/pages/bedtime-library.json', 'utf8')).find(s => s.id === 'kalpana')
    const prior = story.previousRecording
    if (prior) {
      const index = Math.floor(story.words.length / 2)
      const key = 'bloom.stories.position.' + prior.audio
      // Seed from the shelf so the current player cannot clear the fixture on pagehide.
      await page.goto(base, {waitUntil:'domcontentloaded'})
      await page.evaluate(([key, seconds]) => localStorage.setItem(key, seconds), [key, prior.starts[index]])
      await page.goto(base + '?story=kalpana', {waitUntil:'domcontentloaded'})
      await page.waitForFunction(t => Math.abs(document.querySelector('audio')?.currentTime - t) < .1, story.starts[index])
      await page.getByText('Start from beginning').click()
      assert.equal(await page.evaluate(key => localStorage.getItem(key), key), null)
    }
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw Error('Blocked') } }))
    await page.goto(base, {waitUntil:'domcontentloaded'})
    await pick.click()
    await play.click()
    await page.waitForFunction(() => document.querySelector('audio')?.currentTime > 0.1)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    console.log(width, 'skip, resume, restart and blocked storage passed')
  } finally {
    await browser.close()
  }
}
