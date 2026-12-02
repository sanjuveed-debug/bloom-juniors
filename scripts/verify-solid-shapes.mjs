// Local real components, mocked speech, synthetic progress, external/APIs blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  await page.addInitScript(() => { Math.random = () => .999 })
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{}; export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
    return route.continue()
  })
  const fixture = `${origin}/test-animation-modules.html?module=shape`
  await page.goto(fixture)
  await page.getByRole('button', { name: /Learn the Shapes/ }).click()
  const shapes = ['Cube', 'Sphere', 'Cylinder', 'Cone', 'Cuboid', 'Pyramid']
  const geometry = new Set()
  for (const name of shapes) {
    const choice = page.getByRole('button', { name: `Explore ${name}`, exact: true })
    const size = await choice.boundingBox()
    assert.ok(size.width >= 44 && size.height >= 44)
    await choice.focus()
    await page.keyboard.press('Enter')
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    const image = page.getByRole('img', { name, exact: true })
    await expect(image).toBeVisible()
    const drawing = await image.locator('g').innerHTML()
    assert.ok(drawing.includes('<path') || drawing.includes('<circle'))
    geometry.add(drawing)
    await image.screenshot({ path: `tmp/solid-shape-${name.toLowerCase()}.png` })
  }
  assert.equal(geometry.size, 6, 'six distinct solid drawings')
  await page.goto(fixture)
  await page.getByRole('button', { name: /Build a Tower/ }).click()
  assert.equal(await page.locator('[data-tower-shape] svg[data-solid-shape]').count(), 6)
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 900 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await page.screenshot({ path: `tmp/solid-shapes-tower-${width}.png`, fullPage: true })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(fixture)
  await page.getByRole('button', { name: /Shape Quiz/ }).click()
  const picture = page.locator('svg[data-solid-shape][role="img"]')
  await expect(picture).toBeVisible()
  await expect(picture).toHaveAttribute('aria-label', 'A solid with six equal square faces.')
  assert.equal((await picture.getAttribute('aria-label')).includes('Cube'), false)
  const before = await picture.evaluate(el => el.getBoundingClientRect().toJSON())
  await page.waitForTimeout(2300)
  const after = await picture.evaluate(el => el.getBoundingClientRect().toJSON())
  assert.equal(before.width, after.width)
  assert.equal(before.height, after.height)
  assert.equal(await picture.evaluate(el => el.parentElement.getAnimations().length), 0)
  assert.deepEqual(errors, [])
  console.log('PASS: six distinct solid illustrations, accessible learning names, 44px selectors, complete tower choices, steady quiz image and mobile/desktop fit. Speech mocked; synthetic fixture.')
} finally { await browser.close() }
