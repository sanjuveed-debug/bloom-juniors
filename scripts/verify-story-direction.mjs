// Public guest story; isolated storage, controlled voice, no cloud or messages.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
let watchVerified = false
try {
  for (const [width, height, reducedMotion] of [[390, 844, 'no-preference'], [320, 568, 'reduce'], [1366, 900, 'no-preference']]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
      if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};const speak=(_text,options={})=>{window.storyVoice=options};export function useSpeech(){return {speak,stopSpeaking:noop,primeSpeech:noop,speaking:false}}' })
      return route.continue()
    })
    const camera = page.getByTestId('story-camera')
    const matrix = () => camera.evaluate(node => {
      const m = new DOMMatrix(getComputedStyle(node).transform)
      return { scale: m.a, x: m.e, y: m.f }
    })
    const frozenFrame = () => page.locator('.story-stage').evaluate(stage =>
      ['.story-stage-camera', '.story-stage-bumi', '.bumi-reaction', '.bumi-arm-right', '.bumi-body-motion']
        .map(selector => getComputedStyle(stage.querySelector(selector)).transform))
    const next = () => page.getByRole('button', { name: 'Next scene →', exact: true }).click()
    const wide = async () => {
      await expect.poll(async () => Math.abs((await matrix()).scale - 1)).toBeLessThan(.001)
      assert.ok(Math.abs((await matrix()).x) < .01)
    }
    await page.goto(`${origin}/play/story`)
    await expect(page.locator('.bumi-rig')).toBeVisible()
    await page.getByRole('button', { name: 'Play the story You control the torch', exact: true }).click()
    if (reducedMotion !== 'reduce') {
      await page.waitForTimeout(100)
      await page.getByRole('button', { name: 'Pause story', exact: true }).click()
      await expect(page.locator('[data-bumi-paused=true]')).toBeVisible()
      await page.waitForTimeout(60)
      const frozen = await frozenFrame()
      await page.waitForTimeout(400)
      assert.deepEqual(await frozenFrame(), frozen, 'Pause must freeze both camera and articulated Bumi')
      await page.getByRole('button', { name: 'Continue & play You control the torch', exact: true }).click()
    }
    await expect.poll(async () => (await matrix()).scale).toBeCloseTo(1.55, 2)
    await page.screenshot({ path: `tmp/story-directed-shadow-${width}.png` })
    await next()
    if (width === 390) {
      await page.waitForTimeout(100)
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
        document.dispatchEvent(new Event('visibilitychange'))
        window.storyVoice?.onEnd()
      })
      await expect(page.locator('[data-bumi-paused=true]')).toBeVisible()
      await page.waitForTimeout(60)
      const hiddenFrame = await frozenFrame()
      await page.waitForTimeout(400)
      assert.deepEqual(await frozenFrame(), hiddenFrame)
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => false })
        document.dispatchEvent(new Event('visibilitychange'))
      })
      await expect(page.locator('.story-stage')).toHaveAttribute('data-story-scene', '1')
      await page.getByRole('button', { name: 'Continue & play You control the torch', exact: true }).click()
    }
    await expect.poll(async () => (await matrix()).scale).toBeCloseTo(1.65, 2)
    const puppet = await page.locator('[data-story-puppet]').boundingBox()
    const frame = await page.locator('.story-stage').boundingBox()
    assert.ok(puppet.x >= frame.x && puppet.y >= frame.y && puppet.x + puppet.width <= frame.x + frame.width && puppet.y + puppet.height <= frame.y + frame.height)
    await page.screenshot({ path: `tmp/story-directed-puppet-${width}.png` })
    await next()
    await wide()
    await page.getByRole('button', { name: 'Bigger', exact: true }).click()
    await next()
    await wide()
    const small = Number(await page.locator('[data-story-shadow-scale]').getAttribute('data-story-shadow-scale'))
    const paperBefore = await page.locator('[data-story-puppet]').boundingBox()
    const torch = page.getByRole('slider', { name: 'Torch distance from paper rabbit' })
    await torch.focus()
    await page.keyboard.press('End')
    await expect(page.locator('[data-bumi-state=celebrate]')).toBeVisible()
    await expect.poll(async () => Number(await page.locator('[data-story-shadow-scale]').getAttribute('data-story-shadow-scale'))).toBeGreaterThan(small * 2)
    const paperAfter = await page.locator('[data-story-puppet]').boundingBox()
    assert.ok(Math.abs(paperBefore.width - paperAfter.width) < .01, 'Paper must stay fixed during the experiment')
    await next()
    await wide()
    await expect(page.locator('[data-bumi-state=celebrate]')).toBeVisible()
    await next()
    await page.getByRole('button', { name: '← Move farther away', exact: true }).click()
    await expect(page.locator('[data-bumi-state=nod]')).toBeVisible()
    await next()
    await page.getByRole('button', { name: 'Switch off the torch', exact: true }).click()
    await expect(page.locator('[data-bumi-state=wave]')).toBeVisible()
    await expect(page.locator('[data-story-shadow-scale]')).toHaveCount(0)
    await next()
    await page.getByRole('button', { name: 'Our discovery →', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'A little light. A big discovery.', exact: true })).toBeVisible()
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('bloom_guest_story_adventure_v1')))
    assert.equal(saved.report.mode, 'play')
    assert.equal(saved.report.prediction, 'Bigger')
    if (width === 390 && await page.evaluate(() => Boolean(window.storyVoice))) {
      await page.getByRole('button', { name: 'Play again', exact: true }).click()
      await page.getByRole('button', { name: 'Watch & listen The story plays itself', exact: true }).click()
      for (let scene = 0; scene < 8; scene++) {
        await expect(page.locator('.story-stage')).toHaveAttribute('data-story-scene', String(scene))
        await page.evaluate(() => window.storyVoice.onEnd())
        if (scene === 7) break
        await expect(page.locator('.story-stage')).toHaveAttribute('data-story-scene', String(scene + 1))
      }
      await expect(page.getByRole('heading', { name: 'A little light. A big discovery.', exact: true })).toBeVisible()
      const watched = await page.evaluate(() => JSON.parse(localStorage.getItem('bloom_guest_story_adventure_v1')))
      assert.equal(watched.mode, 'watch')
      assert.equal(watched.prediction, null)
      assert.deepEqual(watched.report, saved.report, 'Replay must keep the first discovery report')
      watchVerified = true
    }
    if (reducedMotion === 'reduce') {
      assert.equal(await camera.evaluate(node => node.getAnimations().length), 0)
      assert.equal(await page.locator('.bumi-body-motion').evaluate(node => getComputedStyle(node).animationName), 'none')
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log(`PASS: directed shots, frozen camera/Bumi, action reactions, fixed-paper experiment, keyboard torch, play completion and reduced motion at 320/390/1366px. ${watchVerified ? 'Controlled watch replay verified.' : 'Voice blocked; watch autoplay not exercised.'} Physical-device feel unverified.`)
} finally { await browser.close() }
