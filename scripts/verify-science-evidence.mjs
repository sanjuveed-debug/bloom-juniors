// Real parent routes, synthetic historical records; external/API traffic blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch()
try {
  for (const age of ['early', 'junior']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
    })
    await page.goto(`${origin}/robots.txt`)
    const progress = { avatar: 'rumi', totalStars: 2, sessions: [{ module: 'science', ...(age === 'early' ? { foundationLessonId: 'science-sky-blue' } : {}), date: Date.now() - 1000, total: 1, correct: 1, accuracy: 100, stars: 2 }], science: { played: 1, lastAccuracy: 100 }, learningJourney: { skills: { science: { attempts: 1, mastery: 100, lastAccuracy: 100, lastPlayedAt: Date.now() - 1000 } } } }
    await page.evaluate(progress => localStorage.setItem('yaagvi_progress_v1', JSON.stringify(progress)), progress)
    await page.goto(`${origin}/test-${age === 'early' ? 'picnic' : 'market'}-profile.html`)
    await page.getByRole('button', { name: 'Parents', exact: true }).click()
    for (const digit of ['1', '2', '3', '4']) await page.getByRole('button', { name: digit, exact: true }).click()
    await page.getByRole('button', { name: 'Stats', exact: true }).click()
    if (age === 'early') {
      await expect(page.getByText('Guided investigation · no answer accuracy measured', { exact: true })).toBeVisible()
      await expect(page.getByText('Mastered · 100%', { exact: true })).toHaveCount(0)
      await expect(page.getByText('100% last session', { exact: true })).toHaveCount(0)
    } else {
      await expect(page.getByText('Guided investigation · no answer accuracy measured', { exact: true })).toHaveCount(0)
      await expect(page.getByText('Mastered · 100%', { exact: true })).toBeVisible()
    }
    await page.screenshot({ path: `tmp/science-evidence-${age}.png`, fullPage: true })
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
    assert.deepEqual(saved.sessions, progress.sessions)
    assert.deepEqual(saved.learningJourney.skills.science, progress.learningJourney.skills.science)
    assert.equal(saved.totalStars, progress.totalStars)
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('PASS: Early parent stats explain guided science without historical mastery/accuracy claims; Junior assessed science remains scored; saved history/rewards unchanged.')
} finally { await browser.close() }
