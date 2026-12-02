import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
await mkdir('tmp', { recursive: true })
const browser = await chromium.launch({headless:true})
const base = process.env.BASE_URL || 'http://127.0.0.1:5174'
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/api/**', route => route.fulfill({status:503, body:''}))
  for (const width of [390, 1440]) {
    await page.setViewportSize({width, height:900})
    for (const module of ['phonics', 'math']) {
      await page.goto(`${base}/test-guided-starter.html?module=${module}`)
      await page.locator('[data-correct-answer="true"]').waitFor()
      assert.match(await page.locator('body').innerText(), /1\/5/)
      assert.equal(await page.getByText('What shall we learn today?',{exact:true}).count(),0)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      await page.waitForTimeout(900) // Let the existing entrance animations finish for visual review.
      await page.screenshot({path:`tmp/guided-${module}-${width}.png`,fullPage:true})
      for(let round = 1; round <= 5; round++) {
        const answer = page.locator('[data-correct-answer="true"]').first()
        await answer.click()
        if(round < 5) await page.getByText(new RegExp(`(?:Round )?${round+1}/5`)).waitFor({timeout:15000})
      }
      await page.waitForFunction(() => document.querySelector('[data-testid="completion"]').textContent.length > 0)
      const result = JSON.parse(await page.getByTestId('completion').textContent())
      assert.equal(result.total,5)
      assert.equal(result.correct,5)
      assert.equal(await page.getByTestId('completion').getAttribute('data-count'),'1')
      console.log(`PASS ${module}: five-question completion once at ${width}px`)
      await page.goto(`${base}/test-guided-starter.html?module=${module}&regular=1`)
      await page.getByRole('button',{name:module === 'math' ? /Counting/ : /Sound Pop/}).waitFor()
      console.log(`PASS ${module}: regular chooser preserved at ${width}px`)
    }
  }
  await page.goto(`${base}/test-guided-starter.html?activation=1`)
  assert.equal(await page.getByTestId('activation-count').innerText(), '0')
  await page.getByRole('button',{name:'Start first activity',exact:true}).click()
  await page.locator('[data-correct-answer="true"]').waitFor()
  assert.equal(await page.getByTestId('activation-count').innerText(), '1')
  await page.getByRole('button',{name:'Refresh progress',exact:true}).click()
  assert.equal(await page.getByTestId('activation-count').innerText(), '1')
  console.log('PASS activation: rendered activity starts once, progress rerenders do not duplicate it')
  assert.deepEqual(errors,[])
} finally { await browser.close() }
