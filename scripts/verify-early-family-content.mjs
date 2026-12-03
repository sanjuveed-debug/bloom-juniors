// Real Early router and map; local synthetic progress, cloud and voice blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { FOUNDATION_MODULE_CATALOG } from '../src/utils/foundationRecommendations.js'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false;export const supabase={auth:{getSession:async()=>({data:{session:null}})}}' })
    if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
    if (url.pathname.startsWith('/src/components/Dashboard')) return (async () => {
      const response = await route.fetch()
      const body = await response.text()
      assert.ok(body.includes('const handleGatedNavigate ='))
      await route.fulfill({ response, body: body.replace('const handleGatedNavigate =', "window.reviewSacredLaunch = () => onNavigate('sacred', 'weekly-chapter');\nconst handleGatedNavigate =") })
    })()
    if (url.pathname === '/src/App.jsx') return (async () => {
      const response = await route.fetch()
      const body = await response.text()
      assert.ok(body.includes('const showJarvis ='))
      await route.fulfill({ response, body: body.replace('const showJarvis =', 'window.reviewUpdateFamily = handleUpdateProgress;\nconst showJarvis =') })
    })()
    return route.continue()
  })
  const seed = async settings => {
    await page.goto(`${origin}/robots.txt`)
    await page.evaluate(({ modules, settings }) => {
      localStorage.clear(); sessionStorage.clear()
      sessionStorage.setItem('bloomCelebration', 'true')
      localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ avatar: 'rumi', totalStars: 12, dailyChallenge: 'sacred',
        sessions: modules.map(module => ({ module, date: Date.now() - 1000, total: 1, correct: 1, stars: 1 })),
        livingAdventure: { completed: [0, 1, 2, 3, 4] }, ...settings,
      }))
    }, { modules: FOUNDATION_MODULE_CATALOG.early.map(item => item.id), settings })
    await page.goto(`${origin}/test-picnic-profile.html`)
    await expect(page.getByRole('heading', { name: /Hello, Review child/ })).toBeVisible()
    await page.getByRole('navigation', { name: 'Child navigation' }).getByRole('button', { name: 'Explore', exact: true }).click()
    await page.getByRole('button', { name: /All Bloom activities/ }).click()
    if (Object.keys(settings).length) await expect(page.getByRole('button', { name: 'Play Sacred Stories', exact: true })).toHaveCount(0)
    else await expect(page.getByRole('button', { name: 'Play Sacred Stories', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Guided adventures', exact: false }).click()
    await page.getByRole('button', { name: 'Skip', exact: true }).click()
    await page.getByRole('button', { name: 'Maybe later', exact: true }).click()
    await page.getByRole('button', { name: /All activities/ }).click()
  }
  for (const settings of [{ hideSacred: true }, { foundationProfile: { beliefMode: 'pause-faith' } }, { foundationProfile: { previewMode: 'preview-roots' } }, { foundationProfile: { previewMode: 'preview-all' } }]) {
    await seed(settings)
    await page.getByRole('button', { name: 'Play More', exact: false }).click()
    await expect(page.getByRole('button', { name: /Art Studio/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Temple Isle/ })).toHaveCount(0)
    await page.getByRole('button', { name: /Recommended/ }).click()
    await expect(page.getByText('Sacred Stories', { exact: true })).toHaveCount(0)
    await page.evaluate(() => window.reviewSacredLaunch())
    await expect(page.getByRole('button', { name: 'Back to my home', exact: true })).toBeVisible()
    await expect(page.getByText('Sacred Stories', { exact: true })).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Sacred Stories', exact: true })).toHaveCount(0)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
    assert.equal(saved.totalStars, 12)
    assert.equal(saved.sessions.length, FOUNDATION_MODULE_CATALOG.early.length)
    assert.notEqual(saved.childInterest?.active?.moduleId, 'sacred')
    assert.equal((saved.childInterest?.events || []).some(event => event.moduleId === 'sacred'), false)
  }
  await seed({})
  await page.getByRole('button', { name: 'Play More', exact: false }).click()
  await expect(page.getByRole('button', { name: /Art Studio/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Temple Isle/ })).toBeVisible()
  await page.evaluate(() => window.reviewSacredLaunch())
  await expect(page.getByRole('heading', { name: 'Sacred Stories', exact: true, level: 2 })).toBeVisible()
  await page.getByRole('button', { name: /Let.s explore/ }).click()
  await expect(page.getByRole('heading', { name: 'Sacred Stories', exact: true, level: 1 })).toBeVisible()
  await page.evaluate(() => window.reviewUpdateFamily({ foundationProfile: { beliefMode: 'pause-faith' } }))
  await expect(page.getByRole('heading', { name: /Hello, Review child/ })).toBeVisible()
  await expect(page.getByText('Sacred Stories', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Sacred Stories', exact: true })).toHaveCount(0)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
  assert.equal(saved.foundationProfile.beliefMode, 'pause-faith')
  assert.equal(saved.totalStars, 12)
  assert.equal(saved.sessions.length, FOUNDATION_MODULE_CATALOG.early.length)
  assert.deepEqual(errors, [])
  console.log('PASS: Early family hide/pause/preview preferences on map and stale daily recommendation; allowed route retained; no reward/progress changes. Synthetic local profile and voice only.')
} finally { await browser.close() }
