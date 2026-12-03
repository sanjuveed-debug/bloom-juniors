// Real local router; synthetic child progress and mocked speech, no cloud writes.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const profile = 'puzzle-lifecycle-review', key = `eduapp_progress_${profile}`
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
  const sessions = () => page.evaluate(key => (JSON.parse(localStorage.getItem(key))?.sessions || []).filter(session => session.module === 'logic'), key)
  const open = async () => {
    await page.goto(`${origin}/test-picnic-profile.html?profile=${profile}`)
    await page.getByRole('navigation', { name: 'Child navigation' }).getByRole('button', { name: 'Explore' }).click()
    await page.locator('.child-library').getByRole('button', { name: /Puzzle Quest/ }).click()
    await expect(page.getByRole('button', { name: 'Let’s explore →', exact: true })).toHaveCount(0)
    await expect(page.getByText('Level 1: Easy Island', { exact: true })).toBeVisible()
    for (const name of ['Right', 'Right', 'Right', 'Down', 'Down', 'Down']) await page.getByRole('button', { name, exact: true }).click()
    await page.getByRole('button', { name: '▶ Go!', exact: true }).click()
  }
  await open()
  await page.getByRole('button', { name: 'Back to adventure', exact: true }).click()
  await expect(page.getByRole('heading', { name: /Hello, Review child/ })).toBeVisible()
  await page.waitForTimeout(3500)
  assert.equal((await sessions()).length, 0, 'leaving cannot complete the abandoned route')

  await open()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.waitForTimeout(3500)
  assert.equal((await sessions()).length, 0, 'hidden route must not finish')
  await expect(page.getByRole('button', { name: '▶ Go!', exact: true })).toBeDisabled()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(async () => (await sessions()).length, { timeout: 10000 }).toBe(1)
  const saved = (await sessions())[0]
  assert.equal(saved.stars, 2)
  assert.equal(saved.correct, 1)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  assert.deepEqual(errors, [])
  console.log('PASS: mobile real-router maze exit cancels queued route; hidden route pauses, resumes and rewards once. Synthetic progress, mocked speech.')
} finally { await browser.close() }
