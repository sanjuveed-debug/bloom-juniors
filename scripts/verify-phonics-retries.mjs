// Local real router, synthetic progress and narration-ended callbacks; no cloud/API writes.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const profile = 'phonics-retry-review', key = `eduapp_progress_${profile}`
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(({ key }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ avatar: 'rumi', sessions: [{ module: 'math', stars: 1, total: 1, correct: 1, date: Date.now() - 10000 }] }))
  }, { key })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false; export const supabase={auth:{getSession:async()=>({data:{session:null}})}};' })
    if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{}; const speak=(_text,options={})=>queueMicrotask(()=>options.onEnd?.()); export function useSpeech(){return {speak,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
    return route.continue()
  })
  const sessions = () => page.evaluate(key => (JSON.parse(localStorage.getItem(key))?.sessions || []).filter(session => session.module === 'phonics'), key)
  const open = async name => {
    await page.goto(`${origin}/test-picnic-profile.html?profile=${profile}`)
    await page.getByRole('navigation', { name: 'Child navigation' }).getByRole('button', { name: 'Explore' }).click()
    await page.locator('.child-library').getByRole('button', { name: /Sound Pop/ }).click()
    await expect(page.getByRole('button', { name: 'Let’s explore →', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: new RegExp(name) }).click()
  }
  await open('Sound Pop Listen and find the word')
  const right = page.locator('[data-correct-answer="true"]')
  const wrong = page.locator('[data-correct-answer="false"]').first()
  for (let attempt = 0; attempt < 2; attempt++) {
    await wrong.click()
    if (attempt === 0) await expect(right).toBeEnabled()
  }
  const close = page.getByRole('button', { name: 'Close quick tip', exact: true })
  await expect(close).toBeVisible()
  const size = await close.boundingBox()
  assert.ok(size.width >= 44 && size.height >= 44)
  await close.click()
  await expect(right).toBeEnabled()
  for (let round = 0; round < 10; round++) {
    await right.click()
    if (round < 9) await expect(right).toBeEnabled()
  }
  await expect.poll(async () => (await sessions()).length).toBe(1)
  const pop = (await sessions())[0]
  assert.equal(pop.correct, 9)
  assert.equal(pop.supportedCorrect, 1)
  assert.equal(pop.completedCorrect, 10)
  assert.equal(pop.accuracy, 90)

  await open('Sound Buttons Tap the sounds')
  for (let round = 0; round < 6; round++) {
    const track = page.getByTestId('blend-sound-track')
    await expect(track).toHaveAttribute('data-blend-phase', 'tap')
    const buttons = track.getByRole('button')
    for (let sound = 0; sound < await buttons.count(); sound++) await buttons.nth(sound).click()
    await page.getByTestId('blend-sounds-button').click()
    await expect(track).toHaveAttribute('data-blend-phase', 'pick', { timeout: 12000 })
    const question = await page.getByText(/Which picture is "/).first().innerText()
    const word = question.match(/"([a-z]+)"/)[1]
    const correct = page.getByRole('button', { name: `Picture ${word}`, exact: true })
    if (round === 0) {
      const other = page.locator(`button[aria-label^="Picture "]:not([aria-label="Picture ${word}"])`).first()
      await other.click()
      await expect.poll(async () => await other.locator('text=❌').count()).toBe(0)
    }
    await correct.click()
  }
  await expect.poll(async () => (await sessions()).length).toBe(2)
  const blend = (await sessions())[1]
  assert.equal(blend.correct, 5)
  assert.equal(blend.supportedCorrect, 1)
  assert.equal(blend.completedCorrect, 6)
  assert.equal(blend.stars, 6)
  await page.goto(`${origin}/test-picnic-profile.html?profile=${profile}`)
  await page.getByRole('button', { name: 'Parents', exact: true }).click()
  for (const digit of ['1', '2', '3', '4']) await page.getByRole('button', { name: digit, exact: true }).click()
  await page.getByRole('button', { name: 'Stats', exact: true }).click()
  await expect(page.getByText('9 on first try | 1 after support', { exact: true })).toBeVisible()
  await expect(page.getByText('5 on first try | 1 after support', { exact: true })).toBeVisible()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  assert.deepEqual(errors, [])
  console.log('PASS: real-router Sound Pop tip-close retry, ten rounds, six blending choices with retry, saved first-try/support evidence, preserved stars and parent recap. Synthetic profile and speech callbacks.')
} finally { await browser.close() }
