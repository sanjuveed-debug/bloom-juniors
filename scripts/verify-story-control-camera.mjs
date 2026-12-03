// Slow the actual camera to inspect the interactive control between frames.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference', serviceWorkers: 'block' })
  await page.addInitScript(() => {
    localStorage.setItem('bloom_guest_story_adventure_v1', JSON.stringify({ beat: 1, position: 0, updatedAt: 1 }))
    const original = Element.prototype.animate
    Element.prototype.animate = function (...args) { const animation = original.apply(this, args); if (this.classList.contains('story-stage-camera')) animation.playbackRate = .15; return animation }
  })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,speaking:false}}' })
    return route.continue()
  })
  await page.goto(`${origin}/play/story`)
  await page.getByRole('button', { name: 'Continue & play You control the torch', exact: true }).click()
  await expect.poll(() => page.getByTestId('story-camera').evaluate(node => new DOMMatrix(getComputedStyle(node).transform).a)).toBeGreaterThan(1.2)
  await page.getByRole('button', { name: /Next scene/ }).click()
  await page.getByRole('button', { name: 'Bigger', exact: true }).click()
  await page.getByRole('button', { name: /Next scene/ }).click()
  const control = page.getByRole('slider', { name: 'Move torch in the picture', exact: true })
  await expect(control).toBeVisible()
  const inspect = () => control.evaluate(input => {
    const svg = document.querySelector('.story-stage-camera svg'), rect = input.getBoundingClientRect(), value = Number(input.value)
    const torch = new DOMPoint(225 + value * 1.4, 260).matrixTransform(svg.getScreenCTM())
    const x = rect.left + rect.height / 2 + (rect.width - rect.height) * value / 100, y = rect.top + rect.height / 2
    return { distance: Math.hypot(torch.x - x, torch.y - y), scale: new DOMMatrix(getComputedStyle(document.querySelector('.story-stage-camera')).transform).a,
      hit: document.elementFromPoint(x, y) === input }
  })
  let frame = await inspect()
  assert.ok(frame.scale > 1.05, 'inspect while the camera is moving, not after it settles')
  assert.ok(frame.distance < 2, `torch ring drifted ${frame.distance}px during the camera move`)
  assert.equal(frame.hit, true, 'the decorative character must not intercept the torch')
  await page.getByRole('button', { name: 'Pause story', exact: true }).click()
  await expect(control).toHaveCount(0)
  await page.getByRole('button', { name: 'Continue & play You control the torch', exact: true }).click()
  frame = await inspect()
  assert.ok(frame.distance < 2)
  assert.equal(frame.hit, true)
  console.log('PASS: torch ring and native hit target stay attached during a slowed camera move and pause/resume.')
} finally { await browser.close() }
