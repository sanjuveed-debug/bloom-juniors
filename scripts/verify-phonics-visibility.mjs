// Real local router; synthetic progress, controlled speech, external/APIs blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const profile = 'phonics-visibility-review', key = `eduapp_progress_${profile}`
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(({ key }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ avatar: 'rumi', sessions: [{ module: 'math', date: Date.now() - 1000 }] }))
  }, { key })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false; export const supabase={auth:{getSession:async()=>({data:{session:null}})}};' })
    if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{}; const speak=(_text,options={})=>queueMicrotask(()=>options.onEnd?.()); export function useSpeech(){return {speak,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
    return route.continue()
  })
  const visibility = hidden => page.evaluate(hidden => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  const open = async name => {
    await page.goto(`${origin}/test-picnic-profile.html?profile=${profile}`)
    await page.getByRole('navigation', { name: 'Child navigation' }).getByRole('button', { name: 'Explore' }).click()
    await page.locator('.child-library').getByRole('button', { name: /Sound Pop/ }).click()
    await expect(page.getByRole('button', { name: 'Let’s explore →', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: new RegExp(name) }).click()
  }
  await open('Sound Pop Listen and find the word')
  await page.locator('[data-correct-answer="true"]').click()
  await visibility(true)
  await page.waitForTimeout(6500)
  await expect(page.getByText('Round 1/10', { exact: true })).toBeVisible()
  await expect(page.locator('[data-correct-answer="true"]')).toBeDisabled()
  await visibility(false)
  await expect(page.getByText('Round 2/10', { exact: true })).toBeVisible()
  await open('Sound Buttons Tap the sounds')
  const track = page.getByTestId('blend-sound-track')
  const buttons = track.getByRole('button')
  for (let sound = 0; sound < await buttons.count(); sound++) await buttons.nth(sound).click()
  await page.getByTestId('blend-sounds-button').click()
  await visibility(true)
  await page.waitForTimeout(6500)
  await expect(track).toHaveAttribute('data-blend-phase', 'blend')
  await visibility(false)
  await expect(track).toHaveAttribute('data-blend-phase', 'pick', { timeout: 12000 })
  await page.getByRole('button', { name: 'Back to adventure', exact: true }).click()
  await expect(page.getByRole('heading', { name: /Hello, Review child/ })).toBeVisible()
  await page.waitForTimeout(6500)
  const sessions = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).sessions, key)
  assert.equal(sessions.filter(session => session.module === 'phonics').length, 0)
  assert.deepEqual(errors, [])
  console.log('PASS: phonics feedback and blend demonstration pause while hidden, resume once and do not award after exit. Synthetic profile and controlled speech; real device visibility unverified.')
} finally { await browser.close() }
