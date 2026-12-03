// Real local router and saved progress; synthetic child, mocked speech/cloud.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const profile = 'shape-retry-review', key = `eduapp_progress_${profile}`
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false; export const supabase={auth:{getSession:async()=>({data:{session:null}})}};' })
    if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{}; export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
    return route.continue()
  })
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key)
  const sessions = async () => ((await saved())?.sessions || []).filter(session => session.module === 'shapes')
  const open = async mode => {
    await page.goto(`${origin}/test-picnic-profile.html?profile=${profile}`)
    await page.getByRole('navigation', { name: 'Child navigation' }).getByRole('button', { name: 'Explore' }).click()
    await page.locator('.child-library').getByRole('button', { name: /Shape World/ }).click()
    await expect(page.getByRole('button', { name: 'Let’s explore →', exact: true })).toHaveCount(0)
    const choice = page.getByRole('button', { name: new RegExp(mode) })
    const rounds = Number((await choice.innerText()).match(/Answer (\d+) questions/)?.[1])
    await choice.click()
    return rounds
  }
  await open('Build a Tower')
  await expect(page.getByText(/flat bottom to stand on and a flat top/)).toBeVisible()
  await page.locator('[data-tower-shape="Cone"]').click()
  await page.getByRole('button', { name: /Check My Tower/ }).click()
  await expect(page.getByText(/flat bottom AND a flat top/)).toBeVisible()
  assert.equal((await sessions()).length, 0)
  await page.locator('[data-tower-shape="Cone"]').click()
  for (const shape of ['Cube', 'Cylinder', 'Cuboid']) await page.locator(`[data-tower-shape="${shape}"]`).click()
  await page.getByRole('button', { name: /Check My Tower/ }).click()
  await expect.poll(async () => (await sessions()).length).toBe(1)
  const tower = (await sessions())[0]
  assert.equal(tower.total, 1)
  assert.equal(tower.correct, 0)
  assert.equal(tower.supportedCorrect, 1)
  assert.equal(tower.stars, 2)

  const rounds = await open('Shape Quiz')
  assert.ok(rounds > 0)
  for (let round = 0; round < rounds; round++) {
    await page.locator('[data-companion-answer="correct"]').click()
    if (round < rounds - 1) await expect(page.locator('[data-companion-answer="correct"]')).toBeEnabled()
  }
  await page.getByRole('button', { name: 'Back to shape menu', exact: true }).click()
  await page.waitForTimeout(1600)
  assert.equal((await sessions()).length, 1, 'leaving before feedback ends cancels completion')
  await page.getByRole('button', { name: /Shape Quiz/ }).click()
  await page.locator('[data-companion-answer="wrong"]').first().click()
  await expect(page.locator('[data-companion-answer="correct"]')).toBeEnabled()
  for (let round = 0; round < rounds; round++) {
    await page.locator('[data-companion-answer="correct"]').click()
    if (round < rounds - 1) await expect(page.locator('[data-companion-answer="correct"]')).toBeEnabled()
  }
  await expect.poll(async () => (await sessions()).length, { timeout: 10000 }).toBe(2)
  const quiz = (await sessions())[1]
  assert.equal(quiz.firstTryCorrect, rounds - 1)
  assert.equal(quiz.supportedCorrect, 1)
  assert.equal(quiz.completedCorrect, rounds)
  assert.equal(quiz.accuracy, Math.round((rounds - 1) / rounds * 100))
  await page.goto(`${origin}/test-picnic-profile.html?profile=${profile}`)
  await page.getByRole('button', { name: 'Parents', exact: true }).click()
  for (const digit of ['1', '2', '3', '4']) await page.getByRole('button', { name: digit, exact: true }).click()
  await page.getByRole('button', { name: 'Stats', exact: true }).click()
  await expect(page.getByText(`${rounds - 1} independently | 1 after support`, { exact: true })).toBeVisible()
  await expect(page.getByText('0 independently | 1 after support', { exact: true })).toBeVisible()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  assert.deepEqual(errors, [])
  console.log('PASS: tower retry keeps rewards without first-try credit; quiz retry remains playable, saves supported evidence, parent report distinguishes support; menu exit cancels pending feedback. Synthetic progress/speech.')
} finally { await browser.close() }
