// Real Early router with isolated local fixture; provider traffic blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch()
try {
  for (const [width, height] of [[320, 568], [390, 844], [1366, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      return url.origin === origin && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
    })
    await page.goto(`${origin}/test-picnic-profile.html`)
    const hero = page.getByRole('region', { name: 'Your next activity' })
    await expect(hero).toBeVisible({ timeout: 30000 })
    await expect(hero.locator('.bloom-trail-picture > [data-activity-art=picnic]')).toHaveCount(1)
    await expect(page.locator('.child-story-invitation,.child-invitations,.adventure-path')).toHaveCount(0)
    const start = hero.getByRole('button', { name: 'Play with Bumi', exact: false })
    await page.screenshot({ path: `tmp/child-navigation-${width}.png` })
    if (width <= 600) {
      const box = await start.boundingBox()
      assert.ok(box.y >= 0 && box.y + box.height < height - 65, 'Main start fits above bottom navigation without scroll')
    }
    await page.screenshot({ path: `tmp/child-navigation-${width}.png` })
    await start.click()
    await page.getByRole('button', { name: 'Back to adventures', exact: true }).click()
    await expect(hero).toBeVisible()
    await page.getByRole('button', { name: 'Explore', exact: true }).click()
    await expect(page.getByRole('navigation', { name: 'Your picnic adventure path' })).toBeVisible()
    await page.getByRole('button', { name: 'Sounds', exact: true }).click()
    await expect(page.locator('.child-story-invitation,.child-invitations,.adventure-path')).toHaveCount(0)
    await page.getByRole('button', { name: 'Home', exact: true }).click()
    await expect(hero).toBeVisible()
    await page.getByRole('button', { name: 'Explore', exact: true }).click()
    await page.getByRole('button', { name: 'All', exact: true }).click()
    await page.getByRole('button', { name: 'Watch & play with Bumi', exact: false }).click()
    await expect(page.getByRole('heading', { name: 'Bumi and the Giant Shadow', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Back to Bloom', exact: true }).click()
    await expect(hero).toBeVisible()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('PASS: one clear home activity, matching picture, mobile start in view, optional choices in Explore, category filtering, activity/story back to home, and no overflow.')
} finally { await browser.close() }
