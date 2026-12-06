import { activityButton } from './activity-page.mjs'
// Real local Tiny router, synthetic progress and controlled voice; no cloud calls.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    window.voiceEnds = []; window.voiceStops = 0; window.moduleStarts = []
    window.addEventListener('bloom:module-started', event => window.moduleStarts.push(event.detail.moduleId))
    if (!localStorage.getItem('yaagvi_progress_v1')) localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ totalStars: 10, sessions: [] }))
  })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false;export const supabase={auth:{getSession:async()=>({data:{session:null}})}}' })
    if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};export function useSpeech(){return {speak:(_text,options={})=>window.voiceEnds.push(options.onEnd),stopSpeaking:()=>window.voiceStops++,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
    return route.continue()
  })
  const open = async () => {
    await page.goto(`${origin}/test-tiny-profile.html`)
    await page.getByRole('button', { name: 'Explore', exact: true }).click()
    await (await activityButton(page, 'Play Rainbow Garden')).click()
  }
  const hide = value => page.evaluate(value => {
    Object.defineProperty(document, 'hidden', { configurable: true, value })
    document.dispatchEvent(new Event('visibilitychange'))
  }, value)
  const right = page.locator('main [data-companion-answer="correct"]')
  const wrong = page.locator('main [data-companion-answer="wrong"]').first()
  const endVoice = () => page.evaluate(() => window.voiceEnds.at(-1)?.())
  await open()
  await expect.poll(() => page.evaluate(() => window.moduleStarts)).toEqual(['colours'])
  await right.click()
  await hide(true)
  await page.waitForTimeout(2700)
  await endVoice()
  await expect(page.getByText('1/4', { exact: true })).toBeVisible()
  await hide(false)
  await expect(page.getByText('2/4', { exact: true })).toBeVisible()
  await wrong.click()
  await endVoice()
  await expect(wrong).toBeEnabled()
  await wrong.click()
  await endVoice()
  await expect(right).toBeEnabled()
  await expect(page.getByText('Tap the glowing choice.', { exact: true })).toBeVisible()
  await right.click()
  await endVoice()
  await expect(page.getByText('3/4', { exact: true })).toBeVisible()
  await right.click(); await endVoice()
  await expect(page.getByText('4/4', { exact: true })).toBeVisible()
  await right.click()
  await hide(true)
  await page.waitForTimeout(2700)
  await endVoice()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await hide(false)
  await expect(page.getByTestId('completion-stars')).toHaveAttribute('aria-label', '3 stars earned')
  await expect(page.getByText('4 of 4 choices matched', { exact: true })).toBeVisible()
  await expect(page.getByText('3 on first try · 1 after another go', { exact: true })).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
  assert.equal(saved.totalStars, 13)
  assert.equal(saved.sessions.length, 1)
  assert.equal(saved.sessions[0].correct, 3)
  assert.equal(saved.sessions[0].firstTryCorrect, 3)
  assert.equal(saved.sessions[0].supportedCorrect, 1)
  assert.equal(saved.sessions[0].completedCorrect, 4)
  await page.screenshot({ path: 'tmp/tiny-feedback-ending.png', fullPage: true })
  await page.getByRole('button', { name: 'Finish for now', exact: true }).click()
  await page.getByRole('button', { name: 'Parents', exact: true }).click()
  for (const digit of ['1', '2', '3', '4']) await page.getByRole('button', { name: digit, exact: true }).click()
  await page.getByRole('button', { name: 'Stats', exact: true }).click()
  await expect(page.getByText('3 on first try | 1 after support', { exact: true })).toBeVisible()
  await open()
  // A late narration callback from a game that has been left must do nothing.
  await right.click()
  await page.getByRole('button', { name: '← Home', exact: true }).click()
  const home = await page.locator('body').innerText()
  await page.evaluate(() => window.voiceEnds.forEach(end => end?.()))
  await page.waitForTimeout(2700)
  assert.equal(await page.locator('body').innerText(), home)
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')).sessions.length), 1)
  // Every choice game's study picture stays still in normal motion; counting is tap-driven.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const title of ['Rainbow Garden', 'Shape River', 'Counting Falls', 'Animal Jungle', 'Fruit Orchard', 'Wiggle Meadow', 'Letter Tree']) {
    await page.goto(`${origin}/test-tiny-profile.html`)
    await page.getByRole('button', { name: 'Explore', exact: true }).click()
    await (await activityButton(page, `Play ${title}`)).click()
    await page.waitForTimeout(700)
    const picture = page.locator('.tiny-choice section > div').first()
    assert.equal(await picture.evaluate(el => el.getAnimations({ subtree: true }).filter(animation => animation.effect.getTiming().iterations === Infinity).length), 0)
    for (const width of [320, 390, 1366]) {
      await page.setViewportSize({ width, height: 844 })
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${title}: overflow at ${width}`)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    if (title === 'Counting Falls') {
      const object = page.getByTestId('toddler-counting-scene').getByRole('button').first()
      await object.click()
      await expect(object).toHaveAttribute('aria-pressed', 'true')
      await page.screenshot({ path: 'tmp/tiny-counting-normal-motion.png', fullPage: true })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await expect.poll(() => object.locator('.counting-river-picture').evaluate(el => getComputedStyle(el).transform)).toBe('none')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    if (title === 'Rainbow Garden') await page.screenshot({ path: 'tmp/tiny-colours-calm.png', fullPage: true })
  }
  assert.deepEqual(errors, [])
  console.log('PASS: Tiny question/final feedback pauses hidden, retry support is preserved, rewards remain first-choice-only, and late voice callbacks after exit do nothing. Synthetic profile/controlled voice.')
} finally { await browser.close() }
