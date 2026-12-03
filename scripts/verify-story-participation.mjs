// Local real-router review only. Synthetic progress; voice, analytics and APIs blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const profile = 'story-participation-review', key = `eduapp_progress_${profile}`
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(({ key }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
      avatar: 'rumi', totalStars: 8, sessions: [{ module: 'story', stars: 3, accuracy: 100, total: 6, correct: 6, date: Date.now() - 10000 }, { module: 'exercise', stars: 5, accuracy: 100, total: 8, correct: 8, date: Date.now() - 5000 }],
      learningJourney: { skills: { story: { mastery: 100, attempts: 6, correct: 6, lastAccuracy: 100 }, exercise: { mastery: 100, attempts: 8, correct: 8, lastAccuracy: 100 } } },
      story: { booksRead: 1, storyStats: {} },
    }))
  }, { key })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: `export const isSupabaseConfigured=false; export const supabase={auth:{getSession:async()=>({data:{session:null}})}};` })
    return url.pathname.startsWith('/api/') ? route.abort() : route.continue()
  })
  const openParents = async () => {
    await page.getByRole('button', { name: 'Parents', exact: true }).click()
    for (const digit of ['1', '2', '3', '4']) await page.getByRole('button', { name: digit, exact: true }).click()
    await page.getByRole('button', { name: 'Stats', exact: true }).click()
  }
  await page.goto(`${origin}/test-picnic-profile.html?profile=${profile}`)
  await openParents()
  await expect(page.getByText('Story activity · no reading accuracy measured', { exact: true })).toBeVisible()
  await expect(page.getByText('Movement activity · no answer accuracy measured', { exact: true })).toBeVisible()
  await expect(page.getByText('Learning Journey 🧭', { exact: true })).toHaveCount(0)
  await expect(page.getByText('100%', { exact: true })).toHaveCount(0)
  await page.goto(`${origin}/test-picnic-profile.html?profile=${profile}`)
  await page.getByRole('button', { name: 'Explore', exact: true }).click()
  await page.getByRole('button', { name: 'Watch & play with Bumi', exact: false }).click()
  await page.getByRole('button', { name: 'Story library', exact: false }).click()
  const personal = page.getByRole('button').filter({ has: page.getByRole('heading', { name: /Review and/ }) }).first()
  await expect(personal).toBeVisible()
  await personal.click()
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next story page', exact: true }).click()
  await page.getByRole('button', { name: 'Finish story', exact: true }).click()
  await expect.poll(async () => page.evaluate(key => JSON.parse(localStorage.getItem(key)).story.booksRead, key)).toBe(2)
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key)
  const last = saved.sessions.at(-1)
  assert.equal(last.module, 'story')
  assert.equal(last.pagesViewed, 5)
  assert.equal(last.stars, 3)
  for (const field of ['accuracy', 'total', 'correct']) assert.equal(field in last, false)
  assert.equal(saved.learningJourney.skills.story.attempts, 6, 'legacy evidence remains unchanged')
  assert.equal(saved.learningJourney.skills.story.mastery, 100, 'no destructive migration')
  await page.goto(`${origin}/test-picnic-profile.html?profile=${profile}`)
  await openParents()
  await expect(page.getByText('Story activity · no reading accuracy measured · 5 pages viewed', { exact: true })).toBeVisible()
  await expect(page.getByText('100%', { exact: true })).toHaveCount(0)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  assert.deepEqual(errors, [])
  console.log('PASS: actual home/library/finish saves participation and rewards without reading scores; old mastery preserved but hidden from parent claims. Synthetic progress, voice blocked.')
} finally { await browser.close() }
