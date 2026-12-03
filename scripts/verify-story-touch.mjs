// Public story, isolated storage, controlled narration, no APIs or external traffic.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { storyShadowGeometry } from '../src/utils/storyAdventure.js'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  for (const [width, reducedMotion] of [[320, 'reduce'], [390, 'no-preference'], [1366, 'no-preference']]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion, hasTouch: true, serviceWorkers: 'block' })
    const page = await context.newPage(), errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
      if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};const speak=()=>{};export function useSpeech(){return {speak,stopSpeaking:noop,primeSpeech:noop,speaking:false}}' })
      return route.continue()
    })
    const handle = page.getByRole('slider', { name: 'Move torch in the picture', exact: true })
    const next = () => page.getByRole('button', { name: 'Next scene', exact: false }).click()
    await page.goto(`${origin}/play/story`)
    await expect(handle).toHaveCount(0)
    await page.getByRole('button', { name: 'Play the story You control the torch', exact: true }).click()
    await next(); await next()
    await expect(handle).toHaveCount(0)
    await page.getByRole('button', { name: 'Bigger', exact: true }).click()
    await next()
    await expect(handle).toBeVisible()
    await expect(handle).toHaveValue('0')
    await expect.poll(() => page.getByTestId('story-camera').evaluate(node => new DOMMatrix(getComputedStyle(node).transform).a)).toBeCloseTo(1, 3)
    const paper = page.locator('[data-story-puppet]'), before = await paper.boundingBox()
    await handle.scrollIntoViewIfNeeded()
    const box = await handle.boundingBox()
    assert.ok(box.width >= 44 && box.height >= 44)
    const y = box.y + box.height / 2, start = box.x + 22, end = box.x + box.width - 22
    if (width === 390) {
      const cdp = await context.newCDPSession(page)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: start, y }] })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: (start + end) / 2, y }] })
      await expect.poll(async () => Number(await handle.inputValue())).toBeGreaterThan(20)
      const mid = Number(await handle.inputValue())
      assert.ok(mid < 80)
      const visibleScale = await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve(Number(document.querySelector('[data-story-shadow-scale]').dataset.storyShadowScale)))))
      assert.ok(Math.abs(visibleScale - storyShadowGeometry(mid).scale) < .002, 'shadow follows touch by the next frame')
      await page.locator('.story-stage').screenshot({ path: 'tmp/story-touch-mobile.png' })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
      await expect(handle).toHaveValue(String(mid))
      await cdp.detach()
    } else {
      await page.mouse.move(start, y); await page.mouse.down()
      await page.mouse.move(end + 60, y, { steps: 8 }); await page.mouse.up()
      await expect(handle).toHaveValue('100')
    }
    await handle.focus(); await page.keyboard.press('End')
    await expect(handle).toHaveValue('100')
    await expect(page.locator('[data-story-shadow-scale]')).toHaveAttribute('data-story-shadow-scale', storyShadowGeometry(100).scale.toFixed(3))
    const after = await paper.boundingBox()
    assert.ok(Math.abs(before.width - after.width) < .01, `${width}: paper remains the same size (${before.width}, ${after.width})`)
    await page.getByRole('button', { name: 'Pause story', exact: true }).click()
    await expect(handle).toHaveCount(0)
    await page.getByRole('button', { name: 'Watch & listen The story plays itself', exact: true }).click()
    await expect(handle).toHaveCount(0)
    await page.getByRole('button', { name: 'Pause story', exact: true }).click()
    await page.getByRole('button', { name: 'Continue & play You control the torch', exact: true }).click()
    await expect(handle).toHaveValue('100')
    await next(); await expect(handle).toHaveCount(0); await next()
    await handle.focus(); await page.keyboard.press('Home')
    await expect(handle).toHaveValue('0')
    await expect(page.locator('[data-story-shadow-scale]')).toHaveAttribute('data-story-shadow-scale', storyShadowGeometry(0).scale.toFixed(3))
    await expect(page.getByRole('slider', { name: 'Torch distance from paper rabbit' })).toHaveValue('0')
    await next(); await expect(handle).toHaveCount(0)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('bloom_guest_story_adventure_v1')))
    assert.equal(saved.beat, 6); assert.equal(saved.report, null)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.deepEqual(errors, [])
    await context.close()
  }
  console.log('PASS: direct touch/cancel, mouse clamp, keyboard, immediate correct shadow, fixed paper, pause/resume, saved state and 320 reduced/390/1366 fit. No completion awarded. Physical touch feel unverified.')
} finally { await browser.close() }
