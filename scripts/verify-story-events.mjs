// Actual public story and gtag queue; external analytics, voice and APIs blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  const events = name => page.evaluate(name => window.dataLayer.filter(call => call[0] === 'event' && call[1] === name).map(call => call[2]), name)
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('bloom_guest_story_adventure_v1')))
  const next = () => page.getByRole('button', { name: 'Next scene →', exact: true }).click()
  const finish = async (mode = 'watch') => {
    for (let scene = 0; scene < 7; scene++) {
      if (mode === 'play' && scene === 2) await page.getByRole('button', { name: 'Smaller', exact: true }).click()
      if (mode === 'play' && scene === 3) await page.getByRole('button', { name: 'Move closer →', exact: true }).click()
      if (mode === 'play' && scene === 5) await page.getByRole('button', { name: '← Move farther away', exact: true }).click()
      if (mode === 'play' && scene === 6) await page.getByRole('button', { name: 'Switch off the torch', exact: true }).click()
      await next()
    }
    await page.getByRole('button', { name: 'Our discovery →', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'A little light. A big discovery.', exact: true })).toBeVisible()
  }
  const watch = () => page.getByRole('button', { name: 'Watch & listen The story plays itself', exact: true }).click()
  const replay = () => page.getByRole('button', { name: 'Play again', exact: true }).click()
  await page.goto(`${origin}/play/story`)
  await watch()
  await finish()
  await expect.poll(async () => (await events('story_adventure_complete')).length).toBe(1)
  const report = (await saved()).report
  await replay(); await watch(); await finish()
  await expect.poll(async () => (await events('story_adventure_complete')).length).toBe(2)
  assert.deepEqual(await events('story_adventure_complete'), [
    { episode: 'giant-shadow', mode: 'watch' }, { episode: 'giant-shadow', mode: 'watch' },
  ])
  assert.equal((await events('story_adventure_start')).length, 2)
  assert.equal((await events('sample_complete')).length, 1, 'The acquisition milestone remains once per tab session')
  assert.deepEqual((await saved()).report, report)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'A little light. A big discovery.', exact: true })).toBeVisible()
  assert.equal((await events('story_adventure_complete')).length, 0, 'Reload is not another completed run')
  assert.equal((await events('story_adventure_start')).length, 0)
  await replay()
  await page.getByRole('button', { name: 'Continue & play You control the torch', exact: true }).click()
  await page.getByRole('button', { name: 'Pause story', exact: true }).click()
  assert.equal((await events('story_adventure_complete')).length, 0)
  await page.getByRole('button', { name: 'Continue & play You control the torch', exact: true }).click()
  await finish('play')
  await expect.poll(async () => (await events('story_adventure_complete')).length).toBe(1)
  assert.deepEqual(await events('story_adventure_complete'), [{ episode: 'giant-shadow', mode: 'play' }])
  assert.deepEqual((await saved()).report, report, 'Fresh run measurement must preserve the original discovery')
  assert.deepEqual(errors, [])
  console.log('PASS: first finish and replays emit once per run; saved-ending reload and pause emit none; current mode and first report stay truthful. Local gtag queue only, no analytics delivery or real usage claim.')
} finally { await browser.close() }
