// Browser check for the 3D Bumi preview opened from "Meet Bumi".
// usage: node scripts/verify-bumi-3d.mjs [origin] (default http://127.0.0.1:5173, page /test-bumi-3d.html)
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const origin = process.argv[2] || 'http://127.0.0.1:5173'
const url = `${origin}/test-bumi-3d.html`
const lazy = /Bumi3DViewer|utils\/bumi3d|\/bumi\/3d\//
const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const results = []
const step = async (name, run) => { await run(); results.push(name); console.log('ok -', name) }

async function session(options = {}, prepare) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...options })
  const page = await context.newPage()
  const errors = [], requests = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('request', request => requests.push(request.url()))
  await prepare?.(page)
  await page.goto(url)
  const open = page.getByRole('button', { name: 'See Bumi in 3D' })
  await expect(open).toBeVisible()
  return { context, page, errors, requests, open, dialog: page.getByRole('dialog', { name: 'Bumi in 3D' }), canvas: page.locator('.bumi-3d-canvas') }
}
const pixels = async canvas => {
  const { data, info } = await sharp(await canvas.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, ...info }
}
const difference = (a, b) => { let sum = 0; for (let i = 0; i < a.data.length; i++) sum += Math.abs(a.data[i] - b.data[i]); return sum / a.data.length }
// Bumi must be clearly drawn and must not touch the edges of the stage at any angle.
function assertFramed({ data, width, height }, label) {
  let teal = 0
  const stage = [238, 246, 232], corner = Math.round(width * 0.12)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 3, [r, g, b] = [data[i], data[i + 1], data[i + 2]]
    if (g > r + 40 && b > r + 20) teal++
    // A band just inside the stage border (the outer pixels can catch the border itself).
    const near = Math.min(x, y, width - 1 - x, height - 1 - y)
    const edge = near >= 3 && near < 8
    const inCorner = (x < corner || x >= width - corner) && (y < corner || y >= height - corner)
    if (edge && !inCorner) assert.ok(Math.abs(r - stage[0]) + Math.abs(g - stage[1]) + Math.abs(b - stage[2]) < 30, `${label}: model reaches the stage edge at ${x},${y}`)
  }
  assert.ok(teal / (width * height) > 0.12, `${label}: Bumi is not visibly drawn`)
}
const yaw = canvas => canvas.getAttribute('data-yaw').then(Number)
const pitch = canvas => canvas.getAttribute('data-pitch').then(Number)
const inViewport = async (page, locator, label) => {
  const box = await locator.boundingBox(), size = page.viewportSize()
  assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width + 0.5 && box.y + box.height <= size.height + 0.5, `${label} leaves the screen`)
  return box
}

try {
  await step('mobile: nothing 3D loads until the preview opens, then the model draws', async () => {
    const { context, page, errors, requests, open, dialog, canvas } = await session()
    await page.waitForLoadState('networkidle')
    assert.deepEqual(requests.filter(request => lazy.test(request)), [], '3D code or model requested before opening')
    await open.click()
    await expect(page.locator('[data-bumi-3d="ready"]')).toBeVisible({ timeout: 30000 })
    // React StrictMode mounts twice in development, so the dev server may see one aborted extra request.
    assert.ok(requests.some(request => /Bumi3DViewer/.test(request)) && requests.some(request => /\/bumi\/3d\/.*\.glb/.test(request)))
    await inViewport(page, dialog, 'dialog')
    const box = await inViewport(page, canvas, 'canvas')
    assert.ok(box.width >= 240 && Math.abs(box.width - box.height) < 2)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow')
    for (const button of await dialog.getByRole('button').all()) { const size = await button.boundingBox(); assert.ok(size.width >= 48 && size.height >= 48, 'touch target under 48px') }
    const front = await pixels(canvas)
    assertFramed(front, 'front view')
    await page.screenshot({ path: 'tmp/bumi-3d-mobile.png' })

    const client = await context.newCDPSession(page)
    const touch = (type, x, y) => client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }], modifiers: 0 })
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2
    await touch('touchStart', cx, cy)
    for (let i = 1; i <= 6; i++) await touch('touchMove', cx + i * 20, cy)
    await touch('touchEnd')
    assert.ok(await yaw(canvas) > 40, 'touch drag did not turn Bumi')
    assert.equal(await pitch(canvas), 0)
    const turned = await pixels(canvas)
    assert.ok(difference(front, turned) > 4, 'picture did not change after the drag')
    assertFramed(turned, 'after touch drag')
    await page.screenshot({ path: 'tmp/bumi-3d-mobile-turned.png' })

    await dialog.getByRole('button', { name: 'Reset view' }).click()
    await expect(canvas).toHaveAttribute('data-yaw', '0')
    await expect.poll(async () => difference(front, await pixels(canvas))).toBeLessThan(0.5)

    await dialog.getByRole('button', { name: 'Turn Bumi right' }).click()
    await expect(canvas).toHaveAttribute('data-yaw', '30')
    await dialog.getByRole('button', { name: 'Turn Bumi left' }).click()
    await dialog.getByRole('button', { name: 'Turn Bumi left' }).click()
    await expect(canvas).toHaveAttribute('data-yaw', '-30')

    // Tilt as far as it goes both ways and walk all the way round: never clipped.
    for (const direction of [1, -1]) {
      await touch('touchStart', cx, cy)
      for (let i = 1; i <= 10; i++) await touch('touchMove', cx, cy + direction * i * 40)
      await touch('touchEnd')
      assert.equal(Math.abs(await pitch(canvas)), 32)
      for (let turn = 0; turn < 12; turn++) {
        await dialog.getByRole('button', { name: 'Turn Bumi right' }).click()
        await page.waitForTimeout(260)
        assertFramed(await pixels(canvas), `tilt ${direction}, turn ${turn}`)
      }
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(open).toBeFocused()
    await open.click()
    await expect(page.locator('[data-bumi-3d="ready"]')).toBeVisible({ timeout: 30000 })
    assert.equal(await yaw(canvas), 0)
    await dialog.getByRole('button', { name: 'Close 3D Bumi' }).click()
    await expect(dialog).toHaveCount(0)
    assert.deepEqual(errors, [])
    await context.close()
  })

  await step('small phone (320x568): the whole preview fits without sideways scrolling', async () => {
    const { context, page, errors, open, dialog, canvas } = await session({ viewport: { width: 320, height: 568 } })
    await open.click()
    await expect(page.locator('[data-bumi-3d="ready"]')).toBeVisible({ timeout: 30000 })
    await inViewport(page, dialog, 'dialog')
    await inViewport(page, canvas, 'canvas')
    for (const name of ['Turn Bumi left', 'Reset view', 'Turn Bumi right', 'Close 3D Bumi']) await inViewport(page, dialog.getByRole('button', { name }), name)
    assert.ok(await dialog.evaluate(node => node.scrollHeight <= node.clientHeight + 1), 'dialog needs scrolling on a small phone')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow')
    assertFramed(await pixels(canvas), 'small phone')
    await page.screenshot({ path: 'tmp/bumi-3d-small.png' })
    assert.deepEqual(errors, [])
    await context.close()
  })

  await step('desktop pointer: mouse drag turns Bumi, turns are animated', async () => {
    const { context, page, errors, open, dialog, canvas } = await session({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false })
    await open.click()
    await expect(page.locator('[data-bumi-3d="ready"]')).toBeVisible({ timeout: 30000 })
    const box = await canvas.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 - 90, box.y + box.height / 2 + 30, { steps: 6 })
    await page.mouse.up()
    assert.ok(await yaw(canvas) < -40 && await pitch(canvas) > 0)
    const immediately = await page.evaluate(() => { document.querySelector('.bumi-3d-controls button:nth-child(2)').click(); return document.querySelector('.bumi-3d-canvas').dataset.yaw })
    assert.notEqual(immediately, '0', 'reset should ease back when motion is allowed')
    await expect(canvas).toHaveAttribute('data-yaw', '0')
    assert.equal(await dialog.evaluate(node => getComputedStyle(node).animationName), 'bumi-3d-fade')
    await page.screenshot({ path: 'tmp/bumi-3d-desktop.png' })
    assert.deepEqual(errors, [])
    await context.close()
  })

  await step('reduced motion: no fade, and turns and reset jump straight to place', async () => {
    const { context, page, errors, open, dialog, canvas } = await session({ reducedMotion: 'reduce' })
    await open.click()
    await expect(page.locator('[data-bumi-3d="ready"]')).toBeVisible({ timeout: 30000 })
    assert.equal(await dialog.evaluate(node => getComputedStyle(node).animationName), 'none')
    const afterTurn = await page.evaluate(() => { document.querySelector('.bumi-3d-controls button:nth-child(3)').click(); return document.querySelector('.bumi-3d-canvas').dataset.yaw })
    assert.equal(afterTurn, '30')
    const afterReset = await page.evaluate(() => { document.querySelector('.bumi-3d-controls button:nth-child(2)').click(); return document.querySelector('.bumi-3d-canvas').dataset.yaw })
    assert.equal(afterReset, '0')
    const before = await pixels(canvas)
    await page.waitForTimeout(600)
    assert.ok(difference(before, await pixels(canvas)) < 0.01, 'the model moved by itself')
    assert.deepEqual(errors, [])
    await context.close()
  })

  const fallback = async (name, prepare, { expectModelRequest }) => step(name, async () => {
    const { context, page, requests, open, dialog } = await session({}, prepare)
    await open.click()
    const stand = dialog.locator('[data-bumi-3d="fallback"]')
    await expect(stand).toBeVisible({ timeout: 30000 })
    await expect(stand.getByRole('img', { name: 'Bumi, your learning companion' })).toBeVisible()
    await expect(stand.getByRole('status')).toContainText('here is Bumi as usual')
    await expect(dialog.locator('canvas')).toHaveCount(0)
    await inViewport(page, dialog, 'fallback dialog')
    assert.equal(requests.some(request => /\/bumi\/3d\/.*\.glb/.test(request)), expectModelRequest)
    if (name.startsWith('model missing')) await page.screenshot({ path: 'tmp/bumi-3d-fallback.png' })
    await dialog.getByRole('button', { name: 'Close 3D Bumi' }).click()
    await expect(dialog).toHaveCount(0)
    await context.close()
  })
  await fallback('model missing: 2D Bumi is shown instead', page => page.route('**/bumi/3d/*.glb', route => route.abort()), { expectModelRequest: true })
  await fallback('model corrupt: 2D Bumi is shown instead', page => page.route('**/bumi/3d/*.glb', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Bloom Juniors</title>' })), { expectModelRequest: true })
  await fallback('no WebGL: 2D Bumi is shown and the model is never downloaded', page => page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/.test(type) ? null : original.call(this, type, ...rest) }
  }), { expectModelRequest: false })
  await fallback('viewer code unavailable: 2D Bumi is shown instead', page => page.route(/Bumi3DViewer/, route => route.abort()), { expectModelRequest: false })

  // The two places families actually meet it: the landing introduction and the picnic grown-up recap.
  const inProduct = (name, path, reveal, stillOpen) => step(name, async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(`${origin}${path}`)
    await page.getByRole('button', { name: reveal, exact: true }).first().click()
    await page.getByRole('button', { name: 'See Bumi in 3D' }).click()
    const dialog = page.getByRole('dialog', { name: 'Bumi in 3D' }), canvas = page.locator('.bumi-3d-canvas')
    await expect(page.locator('[data-bumi-3d="ready"]')).toBeVisible({ timeout: 30000 })
    await inViewport(page, dialog, 'dialog')
    assertFramed(await pixels(canvas), name)
    await dialog.getByRole('button', { name: 'Turn Bumi right' }).click()
    await expect(canvas).toHaveAttribute('data-yaw', '30')
    await page.screenshot({ path: `tmp/bumi-3d-${path.replace(/\W+/g, '-').replace(/^-|-$/g, '')}.png` })
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(stillOpen(page)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Wave', exact: true })).toBeVisible()
    assert.deepEqual(errors, [])
    await context.close()
  })
  await inProduct('landing "Meet Bumi" introduction: opens above it and returns to it', '/test-bumi-production.html', 'Meet Bumi', page => page.getByText('Your learning mascot'))
  await inProduct('picnic grown-up recap: opens above the recap dialog and returns to it', '/picnic-preview.html', 'For grown-ups', page => page.getByRole('dialog', { name: 'Small plates. A useful idea.' }))

  console.log(`\n${results.length} checks passed against ${url}`)
} finally {
  await browser.close()
}
