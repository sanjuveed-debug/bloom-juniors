// Isolated public player, controlled voice, no account or provider requests.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const origin = process.argv[2] || 'http://127.0.0.1:5176'
const browser = await chromium.launch()
try {
  for (const [width, height] of [[320, 568], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' })
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || url.pathname.startsWith('/api/')) return route.abort()
      if (url.pathname === '/src/hooks/useSpeech.js') return route.fulfill({ contentType: 'application/javascript', body: 'const noop=()=>{};const speak=(_text,o)=>{window.storyVoice=o};export function useSpeech(){return {speak,stopSpeaking:noop,primeSpeech:noop,speaking:false}}' })
      return route.continue()
    })
    await page.goto(`${origin}/play/story`)
    await expect(page.locator('.story-start-actions > button').first()).toHaveText(/Watch & listen/)
    await page.screenshot({ path: `tmp/story-navigation-start-${width}.png` })
    await page.getByRole('button', { name: 'Play the story You control the torch', exact: true }).click()
    const next = page.getByRole('button', { name: 'Next scene →', exact: true })
    const inScreen = async locator => {
      const box = await locator.boundingBox()
      assert.ok(box && box.y >= 0 && box.y + box.height <= height && box.x >= 0 && box.x + box.width <= width, 'Action must fit without scrolling')
    }
    await inScreen(next)
    await expect(page.locator('.story-transcript')).not.toHaveAttribute('open')
    await next.click(); await next.click()
    await expect(next).toBeDisabled()
    await expect(page.locator('.story-next')).toContainText('Tap a rabbit')
    const bigger = page.getByRole('button', { name: 'Bigger', exact: true })
    await inScreen(bigger)
    const choice = await bigger.boundingBox(), footer = await page.locator('.story-next').boundingBox()
    assert.ok(choice.y + choice.height <= footer.y, 'Choice must not hide behind the fixed action')
    await bigger.click(); await next.click()
    await expect(page.locator('.story-next')).toContainText('Move the torch closer')
    await page.getByRole('button', { name: 'Move closer →', exact: true }).click()
    await expect(next).toBeEnabled()
    await page.screenshot({ path: `tmp/story-navigation-${width}.png` })
    await page.evaluate(() => window.storyVoice.onError())
    await expect(page.locator('.story-transcript')).toHaveAttribute('open', '')
    await page.close()
  }
  console.log('PASS: mobile primary watch, visible Next and prediction, blocked-action guidance, torch action, and readable voice failure.')
} finally { await browser.close() }
