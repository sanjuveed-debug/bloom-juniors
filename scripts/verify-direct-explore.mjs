import { activityButton } from './activity-page.mjs'
// Synthetic local age routers; no cloud, external requests or live speech.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch({ headless: true })
try {
  for (const age of ['tiny', 'junior']) {
    for (const returning of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.addInitScript(({ age, returning }) => {
        window.heard = []
        if (!localStorage.getItem('yaagvi_progress_v1')) localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ totalStars: 10,
          sessions: returning ? Array.from({ length: 7 }, () => ({ module: age === 'tiny' ? 'colours' : 'reading', total: 1, correct: 1, stars: 1, date: Date.now() - 1000 })) : [],
        }))
      }, { age, returning })
      await page.route('**/*', route => {
        const url = new URL(route.request().url())
        if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
        if (url.pathname === '/src/lib/supabase.js') return route.fulfill({ contentType: 'application/javascript', body: 'export const isSupabaseConfigured=false;export const supabase={auth:{getSession:async()=>({data:{session:null}})}}' })
        if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};export function useSpeech(){return {speak:(text)=>window.heard.push(text),stopSpeaking:noop,primeSpeech:noop,listen:noop,stopListening:noop,speaking:false,listening:false}}' })
        return route.continue()
      })
      const fixture = `${origin}/test-${age === 'tiny' ? 'tiny' : 'market'}-profile.html`
      const explore = () => page.getByRole('button', { name: age === 'tiny' ? 'Explore' : /Explore all subjects/ }).click()
      await page.goto(fixture)
      await explore()
      await expect(page.getByRole('heading', { name: 'What shall we try?' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'What shall we try?' })).toBeFocused()
      await expect(page.locator('.activity-library-open')).toHaveCount(6)
      assert.deepEqual(await page.evaluate(() => window.heard), [])
      const title = age === 'tiny' ? 'Counting Falls' : 'Times Tables'
      await page.getByRole('button', { name: `Hear about ${title}`, exact: true }).click()
      assert.match((await page.evaluate(() => window.heard)).at(-1), new RegExp(title))
      for (const width of [320, 390, 1366]) {
        await page.setViewportSize({ width, height: 844 })
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${age}: overflow at ${width}`)
        for (const button of await page.locator('.activity-library button').all()) {
          const box = await button.boundingBox()
          assert.ok(box.width >= 44 && box.height >= 44, `${age}: small touch target`)
        }
      }
      await page.setViewportSize({ width: 320, height: 844 })
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${age}: large text overflow`)
      await page.evaluate(() => { document.documentElement.style.fontSize = '' })
      await page.setViewportSize({ width: 390, height: 844 })
      if (!returning) await page.screenshot({ path: `tmp/direct-explore-${age}.png`, fullPage: true })
      await (await activityButton(page, `Play ${title}`)).focus()
      await page.keyboard.press('Enter')
      await expect(page.locator('.activity-library')).toHaveCount(0)
      await expect(page.getByRole('button', { name: age === 'tiny' ? /Play!/ : /Start mission/ })).toHaveCount(0)
      if (age === 'tiny') await expect(page.locator('main [data-companion-answer="correct"]')).toBeVisible()
      else await expect(page.getByRole('button', { name: /Match Up/ })).toBeVisible()
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
      assert.equal(saved.totalStars, 10)
      assert.equal(saved.sessions.length, returning ? 7 : 0)
      assert.equal(saved.childInterest.active.source, 'library')
      await page.reload()
      await explore()
      await page.getByRole('button', { name: /Guided adventures/ }).click()
      await expect(page.getByRole('button', { name: age === 'tiny' ? 'Back to my home' : 'Back to my missions', exact: true })).toBeVisible()
      await expect(page.locator('.activity-library')).toHaveCount(0)
      await page.reload()
      await explore()
      await page.getByRole('button', { name: 'Parents', exact: true }).click()
      await expect(page.getByText('Enter your parent PIN to continue')).toBeVisible()
      if (age === 'junior') {
        for (const settings of [{ hideSacred: true }, { foundationProfile: { beliefMode: 'pause-faith' } }, { foundationProfile: { previewMode: 'preview-all' } }]) {
          await page.evaluate(settings => { const saved = JSON.parse(localStorage.getItem('yaagvi_progress_v1')); delete saved.hideSacred; delete saved.foundationProfile; localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ ...saved, ...settings })) }, settings)
          await page.goto(fixture)
          await explore()
          await expect(page.getByRole('button', { name: 'Play World Faiths', exact: true })).toHaveCount(0)
          await page.getByRole('button', { name: /Guided adventures/ }).click()
          if (returning) {
            await page.getByRole('button', { name: /All activities/ }).click()
            await page.getByRole('button', { name: /Full map/ }).click()
            await expect(page.getByTestId('junior-map-briefing')).toBeVisible()
            await expect(page.getByRole('button', { name: /^Temple Isle/ })).toHaveCount(0)
          }
          await page.goto(`${fixture}?target=spirituality`)
          await expect(page.locator('.activity-library')).toBeVisible()
          await expect(page.getByText('World Faiths', { exact: true })).toHaveCount(0)
        }
        await page.evaluate(() => { const saved = JSON.parse(localStorage.getItem('yaagvi_progress_v1')); delete saved.hideSacred; delete saved.foundationProfile; localStorage.setItem('yaagvi_progress_v1', JSON.stringify(saved)) })
        await page.goto(`${fixture}?target=spirituality`)
        await expect(page.getByText('World Faiths', { exact: true })).toBeVisible()
        await page.goto(fixture)
        await page.route('**/src/config/premiumContent.js', async route => {
          const response = await route.fetch()
          await route.fulfill({ response, body: (await response.text()).replace('PREMIUM_GATING_ENABLED = false', 'PREMIUM_GATING_ENABLED = true') })
        })
        await page.reload()
        await explore()
        await page.getByRole('button', { name: 'Play Fractions', exact: true }).click()
        await expect(page.getByRole('heading', { name: 'Premium Adventure!' })).toBeVisible()
        await expect(page.locator('.activity-library')).toBeVisible()
        await page.getByRole('button', { name: 'Maybe later', exact: true }).click()
        await expect(page.getByRole('heading', { name: 'Premium Adventure!' })).toHaveCount(0)
        await page.getByRole('button', { name: 'Play Times Tables', exact: true }).click()
        await expect(page.getByRole('button', { name: /Match Up/ })).toBeVisible()
        if (returning) {
          await page.route('**/src/hooks/useProgress*', async route => {
            const response = await route.fetch()
            let body = await response.text()
            assert.ok(body.includes('ready: hydratedRef.current,'))
            body = body.replace('export function useProgress(profileId) {', `export function useProgress(profileId) {
              const [reviewReady, setReviewReady] = useState(false);
              useEffect(() => { window.releaseReviewSettings = () => setReviewReady(true) }, []);
            `).replace('ready: hydratedRef.current,', 'ready: hydratedRef.current && reviewReady,')
            await route.fulfill({ response, body })
          })
          for (const hideSacred of [true, false]) {
            await page.evaluate(hideSacred => { const saved = JSON.parse(localStorage.getItem('yaagvi_progress_v1')); localStorage.setItem('yaagvi_progress_v1', JSON.stringify({ ...saved, hideSacred })) }, hideSacred)
            await page.goto(`${fixture}?target=spirituality`)
            await expect(page.getByRole('status')).toHaveText('Bumi is finding your saved place...')
            await expect(page.getByText('World Faiths', { exact: true })).toHaveCount(0)
            await page.evaluate(() => window.releaseReviewSettings())
            if (hideSacred) await expect(page.locator('.activity-library')).toBeVisible()
            else await expect(page.getByText('World Faiths', { exact: true })).toBeVisible()
          }
          await page.unroute('**/src/hooks/useProgress*')
        }
      }
      const source = `/src/test-${age === 'tiny' ? 'tiny' : 'market'}-profile.jsx`
      await page.route(`**${source}*`, async route => {
        const response = await route.fetch()
        const body = await response.text()
        assert.match(body, /profileId:\s*null/)
        await route.fulfill({ response, body: body.replace(/profileId:\s*null/, 'classroomMode: true, profileId: null') + '\nwindow.reviewClassroomInjected=true;' })
      })
      await page.goto(fixture)
      assert.equal(await page.evaluate(() => window.reviewClassroomInjected), true)
      await expect(page.getByRole('heading').first()).toBeVisible()
      await expect(page.locator('.activity-library')).toHaveCount(0)
      await page.screenshot({ path: `tmp/direct-classroom-${age}.png`, fullPage: true })
      assert.deepEqual(errors, [])
      await page.close()
    }
  }
  console.log('PASS: fresh/returning Tiny and Junior picture libraries, keyboard launch/focus, manual narration, parent PIN, guided/classroom navigation, family content settings, enabled premium gate, 320/390/1366px and 200% text. No completion/reward on browsing.')
} finally { await browser.close() }
