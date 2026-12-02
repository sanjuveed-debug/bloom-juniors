// Actual Tiny router/answer handlers, real bank questions selected for boundary coverage.
// Synthetic profile and controlled voice; all external/cloud calls are blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { buildTinySession } from '../src/toddler/tinyGameContent.js'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const bank = Array.from({ length: 160 }, (_, seed) => buildTinySession('numbers', 12, seed)).flat()
const questions = [1, 5, 10].map(count => bank.find(q => q.visual.type === 'count' && q.visual.count === count && !q.visual.extra))
questions.push(bank.find(q => q.visual.type === 'count' && q.visual.count === 4 && q.visual.extra === 1))
assert.ok(questions.every(Boolean), 'Boundary questions must exist in the real bank')
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference', serviceWorkers: 'block' })
  const errors = []
  page.on('pageerror', error => errors.push(error.stack))
  await page.addInitScript(() => { if (!localStorage.getItem('yaagvi_progress_v1')) localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ totalStars: 10, sessions: [] })) })
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false;export const supabase={auth:{getSession:async()=>({data:{session:null}})}}' })
    if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};export function useSpeech(){return {speak:(_text,options={})=>queueMicrotask(()=>options.onEnd?.()),stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
    if (url.pathname === '/src/toddler/tinyGameContent.js') {
      const response = await route.fetch()
      return route.fulfill({ response, body: (await response.text()) + `\nconst reviewBuild=buildTinySession;buildTinySession=(id,...args)=>id==='numbers'?${JSON.stringify(questions)}:reviewBuild(id,...args);` })
    }
    return route.continue()
  })
  await page.goto(`${origin}/test-tiny-profile.html`)
  await page.getByRole('button', { name: 'Explore', exact: true }).click()
  await page.getByRole('button', { name: 'Play Counting Falls', exact: true }).click()
  const scene = page.getByTestId('toddler-counting-scene')
  for (let round = 0; round < questions.length; round++) {
    const total = questions[round].answer
    await expect(page.getByText(`${round + 1}/4`, { exact: true })).toBeVisible()
    await expect(scene.locator('.counting-river-object')).toHaveCount(total)
    await expect(scene.getByRole('status')).toHaveText('Touch and count')
    for (const width of [320, 390, 1366]) {
      await page.setViewportSize({ width, height: 844 })
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${total} objects overflow at ${width}`)
      for (const object of await scene.locator('.counting-river-object').all()) {
        const box = await object.boundingBox()
        assert.ok(box.width >= 44 && box.height >= 44)
      }
    }
    await page.setViewportSize({ width: 390, height: 844 })
    const first = scene.locator('.counting-river-object').first()
    if (round === 0) await first.evaluate(el => el.addEventListener('click', () => requestAnimationFrame(() => {
      const flow = el.closest('.counting-river').querySelector('.counting-river-flow')
      window.sawCountingFlow = flow.getAnimations().some(animation => animation.playState === 'running' && animation.effect.getTiming().duration === 200)
    }), { once: true }))
    await first.click(); await first.click()
    if (round === 0) await expect.poll(() => page.evaluate(() => window.sawCountingFlow)).toBe(true)
    await expect(scene.getByRole('status')).toHaveText('1 counted')
    await expect.poll(() => scene.locator('.counting-river-flow').evaluate(el => getComputedStyle(el).transform)).toBe('matrix(1, 0, 0, 1, 0, 12)')
    assert.equal(await scene.locator('.counting-river-flow').evaluate(el => el.getAnimations().some(animation => animation.playState === 'running')), false)
    await expect(page.locator('.tiny-choice [data-bumi-state="point"]')).toBeVisible()
    await scene.getByRole('button', { name: 'Start counting again', exact: true }).click()
    await first.focus(); await page.keyboard.press('Enter')
    await expect(scene.getByRole('status')).toHaveText('1 counted')
    await expect.poll(() => first.locator('.counting-river-picture').evaluate(el => getComputedStyle(el).transform)).toBe('none')
    for (let index = 1; index < total; index++) await scene.locator('.counting-river-object').nth(index).click()
    await expect(scene.getByRole('status')).toHaveText(`${total} counted`)
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')).sessions.length), 0)
    if (total === 10) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
      const lastChoice = await page.locator('main [data-companion-answer]').last().boundingBox()
      assert.ok(lastChoice.y + lastChoice.height <= 844, 'Ten-object answer choices fit a 390x844 phone')
      await page.screenshot({ path: 'tmp/counting-river-ten.png', fullPage: true })
      await page.setViewportSize({ width: 320, height: 568 })
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
      await page.screenshot({ path: 'tmp/counting-river-large-text.png', fullPage: true })
      const overflow = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => {
        const box = el.getBoundingClientRect(); return box.width && (box.left < -1 || box.right > innerWidth + 1)
      }).map(el => `${el.tagName}.${String(el.className).slice(0, 100)}`).slice(0, 12))
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Enlarged text overflow: ${overflow.join(', ')}`)
      await page.evaluate(() => { document.documentElement.style.fontSize = '' })
      await page.setViewportSize({ width: 390, height: 844 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      for (const object of await scene.locator('.counting-river-picture').all()) assert.equal(await object.evaluate(el => getComputedStyle(el).transform), 'none')
      assert.equal(await scene.locator('.counting-river-flow').evaluate(el => getComputedStyle(el).transform), 'none')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    if (questions[round].visual.extra) {
      await expect(scene.locator('[data-new="true"]')).toHaveCount(1)
      await expect(scene.getByRole('button', { name: 'Counted new picture 5, number 5', exact: true })).toBeVisible()
    }
    const right = page.locator('main [data-companion-answer="correct"]')
    await right.click()
    await expect(first).toBeDisabled()
  }
  await expect(page.getByTestId('completion-stars')).toHaveAttribute('aria-label', '4 stars earned')
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
  assert.equal(saved.totalStars, 14)
  assert.equal(saved.sessions.length, 1)
  assert.equal(saved.sessions[0].firstTryCorrect, 4)
  assert.equal(saved.sessions[0].supportedCorrect, 0)
  await page.route('**/src/test-tiny-profile.jsx*', async route => {
    const response = await route.fetch()
    const body = await response.text()
    assert.match(body, /value:\s*"bumi"/)
    await route.fulfill({ response, body: body.replace(/value:\s*"bumi"/, 'value: "yaagvi"') })
  })
  await page.goto(`${origin}/test-tiny-profile.html`)
  await page.getByRole('button', { name: 'Explore', exact: true }).click()
  await page.getByRole('button', { name: 'Play Counting Falls', exact: true }).click()
  await page.getByTestId('toddler-counting-scene').locator('.counting-river-object').first().click()
  await expect(page.locator('.tiny-choice .yaagvi-animated')).toBeVisible()
  await expect(page.locator('.tiny-choice [data-bumi-state]')).toHaveCount(0)
  assert.deepEqual(errors, [])
  console.log('PASS: 1/5/10 and one-more real bank questions; one-to-one count, repeat-tap protection/reset, keyboard/reduced motion, selected companion cue, mobile/desktop targets, feedback lock and unchanged first-choice scoring/rewards.')
} finally { await browser.close() }
