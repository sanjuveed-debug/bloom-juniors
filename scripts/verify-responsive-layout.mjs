import { activityButton } from './activity-page.mjs'
// Synthetic profiles, actual routers, no account/provider calls or permissions.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { FOUNDATION_MODULE_CATALOG } from '../src/utils/foundationRecommendations.js'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const sizes = [[320, 480], [320, 568], [360, 640], [390, 844], [430, 932], [600, 960], [650, 900], [700, 1000], [768, 1024], [820, 1180], [1024, 1366], [667, 375], [844, 390], [1024, 768], [1280, 800]]
const activitySizes = new Set(['320x568', '667x375', '768x1024', '1024x768'])
const failures = [], errors = []
let checked = 0
await fs.mkdir('tmp/responsive', { recursive: true })
const browser = await chromium.launch()
async function inspect(page, label) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(150)
  const problems = await page.evaluate(() => {
    const out = []
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push({ type: 'horizontal-overflow', width: document.documentElement.scrollWidth, viewport: innerWidth })
    const visible = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest('[inert]') && ![...document.querySelectorAll('details:not([open])')].some(details => details.contains(el) && !details.querySelector(':scope > summary')?.contains(el))
    const controls = [...document.querySelectorAll('button, input:not([type=hidden]), select, textarea, summary, [role=button]')]
    for (const el of controls) {
      if (!visible(el) || el.disabled || getComputedStyle(el).pointerEvents === 'none') continue
      // Small diagram regions have equivalent full-size labelled buttons in both explore and quiz.
      if (el.matches('[data-body-part]') && controls.some(button => button.tagName === 'BUTTON' && visible(button) && button.textContent.trim().endsWith(el.getAttribute('aria-label')))) continue
      const target = ['checkbox', 'radio'].includes(el.type) ? el.closest('label') || el : el
      const name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || el.type || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 85)
      const rect = target.getBoundingClientRect()
      if (rect.width < 43 || rect.height < 43) out.push({ type: 'small-target', name, w: Math.round(rect.width), h: Math.round(rect.height), class: el.className })
      target.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
      const r = target.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2
      const hit = document.elementFromPoint(x, y)
      if (!hit || !target.contains(hit)) out.push({ type: 'unreachable-control', name, x: Math.round(x), y: Math.round(y), coveredBy: hit?.className || hit?.tagName, class: el.className })
    }
    scrollTo(0, 0)
    return out
  })
  checked++
  if (problems.length) {
    failures.push({ label, problems })
    await page.screenshot({ path: `tmp/responsive/${label.replace(/[^\w-]/g, '-')}.png` })
  }
}
try {
  for (const age of ['toddler', 'early', 'junior']) {
    for (const [width, height] of sizes) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block', isMobile: true, hasTouch: true })
      const label = `${age}-${width}x${height}`
      page.on('pageerror', error => errors.push({ label, message: error.message }))
      await page.route('**/*', route => {
        const url = new URL(route.request().url())
        if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
        if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};export function useSpeech(){return {speak:noop,stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
        return route.continue()
      })
      const fixture = `${origin}/test-${age === 'toddler' ? 'tiny' : age === 'early' ? 'picnic' : 'market'}-profile.html`
      await page.goto(fixture)
      await expect(page.locator('.bloom-trail-start')).toBeVisible()
      await inspect(page, `${label}-home`)
      const explore = async () => {
        await page.getByRole('button', { name: age === 'junior' ? /^Explore all subjects/ : 'Explore', exact: age !== 'junior' }).click()
        if (age === 'early') await page.getByRole('button', { name: /^All Bloom activities/ }).click()
        await expect(page.locator('.activity-library')).toBeVisible()
      }
      await explore()
      await inspect(page, `${label}-library`)
      if (activitySizes.has(`${width}x${height}`)) {
        for (const module of FOUNDATION_MODULE_CATALOG[age]) {
          if (module.sensitive) continue
          const button = (await activityButton(page, `Play ${module.label}`))
          await button.click()
          await expect(page.locator('.activity-library')).toHaveCount(0)
          if (age === 'early' && module.id === 'story') await expect(page.getByRole('heading', { name: 'Bumi and the Giant Shadow', exact: true })).toBeVisible()
          else await expect(page.locator('.adventure-frame-nav')).toBeVisible()
          await page.waitForTimeout(250)
          await inspect(page, `${label}-${module.id}`)
          if (await page.locator('details').count()) {
            await page.locator('details').evaluateAll(items => items.forEach(item => { item.open = true }))
            await inspect(page, `${label}-${module.id}-expanded`)
          }
          if (age === 'early' && module.id === 'anatomy') {
            await page.getByRole('button', { name: /X-Ray/ }).click()
            await expect(page.locator('[data-body-part][aria-label=Head]')).toHaveCount(0)
            await inspect(page, `${label}-anatomy-xray`)
            await page.getByRole('button', { name: /Quiz/ }).click()
            await expect(page.getByText('Choose a body part', { exact: true })).toBeVisible()
            await expect(page.locator('[data-body-part][aria-label=Head]')).toHaveCount(1)
            await inspect(page, `${label}-anatomy-quiz`)
            const clue = page.locator('p').filter({ hasText: /^Q\d+\/8:/ })
            const first = await clue.textContent(), answer = first.match(/Tap the (.+)!/)[1]
            await page.locator('button').filter({ hasText: /Tummy$/ }).click()
            await expect(page.getByText('✗ Not quite!', { exact: true })).toBeVisible()
            await page.waitForTimeout(1500)
            assert.equal(await clue.textContent(), first, 'Wrong answer keeps the clue')
            await page.locator('button').filter({ hasText: new RegExp(`${answer}$`) }).click()
            await expect(page.getByText('✓ Brilliant!', { exact: true })).toBeVisible()
            await expect(page.getByText(/^Q2\/8:/)).toBeVisible()
          }
          if (age === 'early' && module.id === 'story') await page.getByRole('button', { name: 'Back to Bloom', exact: true }).click()
          else await page.locator('.adventure-frame-nav').getByRole('button', { name: 'Home', exact: true }).click()
          await explore()
        }
      }
      await page.locator('.activity-library').getByRole('button', { name: 'Parents', exact: true }).click()
      await expect(page.getByRole('button', { name: '1', exact: true })).toBeVisible()
      await inspect(page, `${label}-pin`)
      for (const n of ['1', '2', '3', '4']) await page.getByRole('button', { name: n, exact: true }).click()
      await expect(page.getByTestId('parent-reminder-shortcut')).toBeVisible()
      await inspect(page, `${label}-parents`)
      await page.locator('details').evaluateAll(items => items.forEach(item => { item.open = true }))
      await inspect(page, `${label}-parents-expanded`)
      await page.close()
      await fs.writeFile('tmp/responsive/results.json', JSON.stringify({ checked, failures, errors }, null, 2))
      console.log(`Checked ${label}`)
    }
  }
  await fs.writeFile('tmp/responsive/results.json', JSON.stringify({ checked, failures, errors }, null, 2))
  console.log(JSON.stringify({ checked, failedScreens: failures.length, problems: failures.reduce((sum, f) => sum + f.problems.length, 0), errors: errors.length }))
  assert.equal(errors.length, 0, 'No runtime errors')
  assert.ok(checked >= 250, 'Cover the age/device matrix and real activities')
  assert.equal(failures.length, 0, 'See tmp/responsive/results.json for layout failures')
} finally { await browser.close() }
