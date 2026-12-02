// Synthetic profiles and actual routers. GA calls are captured, never transmitted.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  for (const age of ['tiny', 'early', 'junior']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
    const errors = []
    page.on('pageerror', error => errors.push(`${age}: ${error.stack}`))
    await page.addInitScript(() => {
      window.capturedEvents = []
      window.gtag = (...args) => window.capturedEvents.push(args)
      if (!localStorage.getItem('yaagvi_progress_v1')) localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ totalStars: 0, sessions: [] }))
    })
    let releaseModule, requested = false, released = false
    await page.route('**/*', async route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
      if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false;export const supabase={auth:{getSession:async()=>({data:{session:null}})}}' })
      if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};export function useSpeech(){return {speak:(_text,options={})=>queueMicrotask(()=>options.onEnd?.()),stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
      if (age === 'early' && url.pathname === '/src/modules/StarCatch.jsx' && !released) {
        requested = true
        await new Promise(resolve => { releaseModule = resolve })
      }
      return route.continue()
    })
    const fixture = `${origin}/test-${age === 'tiny' ? 'tiny' : age === 'early' ? 'picnic' : 'market'}-profile.html`
    const progress = () => page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
    const telemetry = async () => (await progress()).retentionTelemetry?.events || []
    const activation = async () => (await telemetry()).filter(event => event.type.startsWith('activation_'))
    const types = async () => (await activation()).map(event => event.type)
    const explore = async () => age === 'early'
      ? page.getByRole('navigation', { name: 'Child navigation' }).getByRole('button', { name: 'Explore' }).click()
      : page.getByRole('button', { name: age === 'tiny' ? 'Explore' : /Explore all subjects/ }).click()
    await page.goto(fixture)
    await expect.poll(types).toEqual(['activation_dashboard_view'])
    const firstView = (await activation())[0]
    await page.waitForTimeout(300)
    assert.deepEqual((await activation())[0], firstView)
    await explore()
    assert.deepEqual(await types(), ['activation_dashboard_view'])
    const module = age === 'tiny' ? 'colours' : age === 'early' ? 'tricky' : 'timestables'
    if (age === 'early') await page.locator('.child-library').getByRole('button', { name: /Star Catch/ }).click()
    else await page.getByRole('button', { name: age === 'tiny' ? 'Play Rainbow Garden' : 'Play Times Tables', exact: true }).click()
    if (age === 'early') {
      await expect.poll(() => requested).toBe(true)
      assert.deepEqual(await types(), ['activation_dashboard_view', 'activation_primary_tap'])
      released = true; releaseModule()
      await page.getByRole('button', { name: /Let.*explore/ }).waitFor()
      await page.waitForTimeout(250)
      assert.deepEqual(await types(), ['activation_dashboard_view', 'activation_primary_tap'])
      await page.getByRole('button', { name: /Let.*explore/ }).click()
    }
    await expect.poll(types).toEqual(['activation_dashboard_view', 'activation_primary_tap', 'activation_activity_started'])
    assert.equal((await activation())[2].module, module)
    await page.waitForTimeout(300)
    const emitted = await page.evaluate(() => window.capturedEvents.filter(args => args[0] === 'event' && args[1].startsWith('activation_')))
    assert.deepEqual(emitted.map(args => args[1]), await types())
    const saved = await activation()
    await page.goto(fixture)
    await explore()
    assert.deepEqual(await activation(), saved)
    assert.equal(await page.evaluate(() => window.capturedEvents.filter(args => args[1]?.startsWith('activation_')).length), 0)
    assert.equal((await progress()).sessions.length, 0)
    assert.equal((await progress()).totalStars, 0)
    await page.evaluate(() => localStorage.removeItem('yaagvi_progress_v1'))
    await page.goto(fixture)
    await expect.poll(types).toEqual(['activation_dashboard_view'])
    if (age === 'early') await page.getByRole('button', { name: /Watch & play with Bumi/ }).click()
    else await page.getByRole('button', { name: age === 'tiny' ? /Let.*play/ : /^Start mission/ }).click()
    await expect.poll(types).toEqual(['activation_dashboard_view', 'activation_primary_tap', 'activation_activity_started'])
    assert.equal((await activation())[2].module, age === 'tiny' ? 'tiny-picnic' : age === 'early' ? 'story' : 'market')
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('PASS: three actual age routers record first home/tap/rendered start once, Explore alone does not start, lazy loading/arrival wait, reload preserves original evidence, no sessions/rewards and no GA transmission.')
} finally { await browser.close() }
