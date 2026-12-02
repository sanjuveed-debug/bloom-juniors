// Real local age routers and saved progress; synthetic profiles, no cloud/voice/API calls.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  for (const age of ['tiny', 'junior']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(age => {
      if (!localStorage.getItem('yaagvi_progress_v1')) localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ totalStars: 10, sessions: Array.from({length:7}, () => ({ module: age === 'tiny' ? 'colours' : 'reading', total: 1, correct: 1, stars: 1, date: Date.now() - 1000 })) }))
    }, age)
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
      if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false;export const supabase={auth:{getSession:async()=>({data:{session:null}})}}' })
      if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};const speak=(_text,options={})=>queueMicrotask(()=>options.onEnd?.());export function useSpeech(){return {speak,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
      return route.continue()
    })
    await page.goto(`${origin}/${age === 'tiny' ? 'test-tiny-profile.html' : 'test-market-profile.html'}`)
    await page.getByRole('button', { name: age === 'tiny' ? 'Explore' : /Explore all subjects/ }).click()
    await page.getByRole('button', { name: /All activities/ }).click()
    if (age === 'junior') await page.getByRole('button', { name: /Full map/i }).click()
    await page.getByRole('button', { name: age === 'tiny' ? /CONTINUE:/i : /Number Castle/ }).click()
    const arrival = page.getByRole('button', { name: age === 'tiny' ? /Play!/ : /Start mission/ })
    await arrival.click()
    await expect(arrival).toHaveCount(0)
    if (age === 'tiny') {
      const right = page.locator('main [data-companion-answer="correct"]')
      for (let question = 0; question < 4; question++) {
        await expect(right).toBeEnabled()
        await right.click()
        if (question < 3) await expect(page.getByText(`${question + 2}/4`, { exact: true })).toBeVisible()
      }
    } else {
      await page.getByRole('button', { name: /Match Up/ }).click()
      for (let pair = 0; pair < 6; pair++) {
        const fact = page.getByRole('button', { name: /^\d+ × \d+$/, disabled: false }).first()
        const [a, b] = (await fact.innerText()).match(/\d+/g).map(Number)
        await fact.click()
        await page.getByRole('button', { name: String(a * b), exact: true, disabled: false }).click()
      }
    }
    const expected = age === 'tiny' ? 4 : 6
    await expect(page.getByTestId('completion-stars')).toHaveAttribute('aria-label', `${expected} stars earned`)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
    assert.equal(saved.totalStars, 10 + expected)
    assert.equal(saved.sessions.at(-1).stars, expected)
    await page.getByRole('button', { name: 'Finish for now', exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
    assert.equal(after.totalStars, saved.totalStars)
    assert.equal(after.sessions.length, saved.sessions.length)
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('PASS: Tiny Stars and Super Kids real completions show the same 4/6 stars added to saved totals/session history; finishing adds no reward. Synthetic data and controlled voice.')
} finally { await browser.close() }
