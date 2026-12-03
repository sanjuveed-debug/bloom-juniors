// Actual age routers, isolated synthetic progress, no provider requests or GA.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
await mkdir('tmp', { recursive: true })
const browser = await chromium.launch()
try {
  for (const age of ['tiny', 'early', 'junior']) {
    for (const [width, height] of [[320, 568], [390, 844], [1366, 900]]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block' })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.route('**/*', route => {
        const url = new URL(route.request().url())
        return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
      })
      const fixture = `${origin}/test-${age === 'tiny' ? 'tiny' : age === 'early' ? 'picnic' : 'market'}-profile.html`
      await page.goto(fixture)
      const trail = page.getByRole('region', { name: 'Your adventure trail', exact: true })
      const hero = trail.getByRole('region', { name: 'Your next activity' })
      await expect(hero).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      await expect(trail.locator('[aria-current=step]')).toHaveCount(1)
      await expect(trail.locator('[data-state=later] button')).toHaveCount(0)
      const start = hero.locator('.bloom-trail-start')
      const box = await start.boundingBox()
      await page.screenshot({ path: `tmp/journey-${age}-${width}.png`, fullPage: true })
      if (box.y + box.height > height) console.log(await trail.evaluate(el => [...el.querySelectorAll('.bloom-trail-title,.bloom-trail-current,.bloom-trail-picture,.bloom-trail-mission,.bloom-trail-mission h3,.bloom-trail-mission>p')].map(n => ({ class: n.className, y: n.getBoundingClientRect().y, height: n.getBoundingClientRect().height, padding: getComputedStyle(n).padding, font: getComputedStyle(n).fontSize }))))
      const nav = width <= 650 ? await page.getByRole('navigation', { name: age === 'early' ? 'Child navigation' : age === 'tiny' ? 'Tiny Stars activities' : 'Super Kids activities' }).boundingBox() : null
      assert.ok(box.y >= 0 && box.y + box.height <= (nav?.y || height), `${age} ${width}: primary start fits without scrolling (${JSON.stringify(box)})`)
      const hear = await hero.getByRole('button', { name: 'Hear Bumi', exact: true }).boundingBox()
      assert.ok(hear.y + hear.height <= (nav?.y || height), `${age} ${width}: voice directions also fit above navigation`)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      assert.equal(await page.locator('.bloom-trail-here').evaluate(el => getComputedStyle(el).animationName), 'none')
      await page.screenshot({ path: `tmp/journey-${age}-${width}.png`, fullPage: true })
      const before = await page.evaluate(() => localStorage.getItem('yaagvi_progress_v1'))
      await start.focus(); await page.keyboard.press('Enter')
      await expect(trail).toHaveCount(0)
      if (age === 'tiny') {
        const b = name => page.getByRole('button', { name, exact: true })
        await b('Mute narration').click()
        for (const [i, choice] of ['Choose plate', 'Choose napkin', 'Round mat', 'Square mat'].entries()) {
          await b(choice).click()
          await b(i === 3 ? 'Our picnic is ready ★' : 'Next picture →').click()
        }
        await expect(b('Next: Letter Tree')).toBeVisible()
        if (width === 390) {
          await b('Next: Letter Tree').click()
          await expect(page.getByRole('heading', { name: 'Which letter matches?', exact: true })).toBeVisible()
          await page.locator('.adventure-frame-nav').getByRole('button', { name: 'Home', exact: true }).click()
        } else await b('Finish for now').click()
        await expect(hero).toContainText('Letter Tree')
        await expect(trail.locator('[data-state=done]')).toHaveCount(1)
        await page.reload()
        await expect(hero).toContainText('Letter Tree')
        await hero.locator('.bloom-trail-start').click()
        await expect(page.getByRole('heading', { name: 'Which letter matches?', exact: true })).toBeVisible()
      } else {
        await page.getByRole('button', { name: age === 'early' ? 'Back to adventures' : '← My missions', exact: true }).click()
        await expect(hero).toBeVisible()
        const after = JSON.parse(await page.evaluate(() => localStorage.getItem('yaagvi_progress_v1')))
        assert.equal(after.sessions?.length || 0, JSON.parse(before || '{}').sessions?.length || 0)
        assert.equal(after.totalStars || 0, JSON.parse(before || '{}').totalStars || 0)
      }
      assert.deepEqual(errors, [])
      await page.close()
    }
  }
  console.log('PASS: all three real age routers at 320/390/1366; visible primary, single current marker, future stops not competing buttons, reduced motion, keyboard launch, actual Tiny completion→next subject→reload→launch; no navigation rewards, overflow, runtime errors or provider traffic.')
} finally { await browser.close() }
