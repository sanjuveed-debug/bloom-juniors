// A child plays the free shadow sample and starts the float sample, then the
// parent's account opens on the same device: the child's home offers to keep
// those discoveries, "Keep" moves them into the child's record, and "These
// weren't ..." leaves them out. Uses the local review profile
// (test-picnic-profile.html) against the dev server; external requests blocked.
import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const origin = process.argv[2] || 'http://127.0.0.1:5173'
await mkdir('tmp', { recursive: true })
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.hostname === '127.0.0.1' && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  const button = name => page.getByRole('button', { name })

  // 1. The free shadow sample, played to the end.
  await page.goto(origin + '/play/shadow')
  await expect(page.getByRole('heading', { name: 'How can we change a shadow?' })).toBeVisible({ timeout: 30000 })
  await button('Mute automatic voice').click()
  for (const [guess, move] of [['Bigger', 'Move closer'], ['Smaller', 'Move farther away'], ['It disappears', 'Switch off the torch']]) {
    await button(guess).click()
    await button(move).click()
    if (guess !== 'It disappears') await button('Next experiment').click()
  }
  await button('See our discoveries').click()
  const panel = page.getByRole('region', { name: 'Continue with a parent account' })
  await expect(panel).toContainText('Little Stars (ages 4–6)')
  await expect(panel).toContainText('you can choose to keep this sample')
  await expect(panel.getByRole('link', { name: 'Bumi and the Giant Shadow →' })).toHaveAttribute('href', '/play/story')

  // 2. The float sample, started but not finished.
  await page.goto(origin + '/play/float')
  await expect(button('Float on top')).toBeVisible({ timeout: 30000 })
  await button('Float on top').click()

  // 3. The child's home in the account offers both.
  await page.goto(origin + '/test-picnic-profile.html')
  const offer = page.getByRole('region', { name: 'Keep what Review child already discovered?' })
  await expect(offer).toBeVisible({ timeout: 30000 })
  await expect(offer).toContainText('Change a shadow')
  await expect(offer).toContainText('Finished')
  await expect(offer).toContainText('Will it float?')
  await expect(offer).toContainText('Started: carry on from here')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no horizontal overflow')
  await offer.scrollIntoViewIfNeeded()
  await page.screenshot({ path: 'tmp/guest-import-offer.png' })
  await offer.getByRole('button', { name: 'Keep in Review child’s discoveries' }).click()
  await expect(offer).toHaveCount(0)
  await expect(page.getByRole('status').filter({ hasText: 'Saved.' })).toBeVisible()

  const stored = await page.evaluate(() => ({
    progress: JSON.parse(localStorage.getItem('yaagvi_progress_v1')),
    guestKeys: Object.keys(localStorage).filter(key => key.startsWith('bloom_guest_') && key !== 'bloom_guest_import_skip_v1'),
  }))
  assert.equal(stored.progress.shadowDiscovery.phase, 'complete')
  assert.equal(stored.progress.floatDiscovery.phase, 'drop')
  assert.equal(stored.progress.sessions.filter(session => session.activityId === 'shadow-discovery-first').length, 1)
  assert.deepEqual(stored.guestKeys, [], 'the free sample records are cleared after keeping them')

  // The finished sample is in My discoveries; the unfinished one is the next thing to continue.
  await page.getByRole('button', { name: 'See Review child’s discoveries →' }).click()
  await expect(page.getByRole('heading', { name: 'Change a shadow', exact: true })).toBeVisible()
  await page.screenshot({ path: 'tmp/guest-import-discoveries.png', fullPage: true })
  await page.getByRole('navigation', { name: 'Child navigation' }).getByRole('button', { name: 'Home' }).click()
  await expect(page.getByText('CONTINUE YOUR DISCOVERY')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Will it float?', exact: true })).toBeVisible()

  // 4. Reload: nothing is offered twice.
  await page.reload()
  await expect(page.getByText('CONTINUE YOUR DISCOVERY')).toBeVisible({ timeout: 30000 })
  await expect(page.getByRole('region', { name: /already discovered/ })).toHaveCount(0)

  // 5. "These weren't ..." keeps a sibling's sample out of this child's record.
  await page.evaluate(() => localStorage.clear())
  await page.goto(origin + '/play/float')
  await button('Float on top').click()
  await page.goto(origin + '/test-picnic-profile.html')
  const second = page.getByRole('region', { name: 'Keep what Review child already discovered?' })
  await expect(second).toBeVisible({ timeout: 30000 })
  await second.getByRole('button', { name: 'These weren’t Review child’s' }).click()
  await expect(second).toHaveCount(0)
  const afterSkip = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
  assert.equal(afterSkip.floatDiscovery?.updatedAt || 0, 0, 'skipped sample not imported')
  await page.reload()
  await expect(page.getByRole('heading', { name: /Hello, Review child/ })).toBeVisible({ timeout: 30000 })
  await expect(page.getByRole('region', { name: /already discovered/ })).toHaveCount(0)
  assert.ok(await page.evaluate(() => localStorage.getItem('bloom_guest_float_v1')), 'the sample stays on its own page for another child')

  // A sibling's declined water sample must not hide a later story for this child.
  await page.goto(origin + '/play/story')
  await button('Watch & listen The story plays itself').click()
  for (let scene = 0; scene < 7; scene++) await page.getByRole('button', { name: 'Next scene →', exact: true }).click()
  await page.getByRole('button', { name: 'Our discovery →', exact: true }).click()
  await page.goto(origin + '/test-picnic-profile.html')
  const laterOffer = page.getByRole('region', { name: 'Keep what Review child already discovered?' })
  await expect(laterOffer).toBeVisible({ timeout: 5000 })
  await expect(laterOffer).toContainText('Bumi and the Giant Shadow')
  await expect(laterOffer).not.toContainText('Will it float?')
  await laterOffer.getByRole('button', { name: /Keep in Review child/ }).click()
  await expect(page.getByText('Saved.', { exact: false })).toBeVisible()
  const laterSaved = await page.evaluate(() => JSON.parse(localStorage.getItem('yaagvi_progress_v1')))
  assert.equal(laterSaved.storyAdventure.report.id, 'bumi-giant-shadow')
  assert.equal(laterSaved.floatDiscovery?.updatedAt || 0, 0)
  assert.ok(await page.evaluate(() => localStorage.getItem('bloom_guest_float_v1')), 'the declined sibling sample remains untouched')

  // Storage failure must not erase the sole durable copy or say "Saved".
  await page.evaluate(() => {
    localStorage.clear()
    localStorage.setItem('bloom_guest_story_adventure_v1', JSON.stringify({ beat: 2, mode: 'watch', updatedAt: 100 }))
  })
  await page.goto(origin + '/test-picnic-profile.html')
  const retryOffer = page.getByRole('region', { name: 'Keep what Review child already discovered?' })
  await expect(retryOffer).toContainText('Bumi and the Giant Shadow')
  await page.evaluate(() => {
    const write = Storage.prototype.setItem
    window.restoreStorageWrites = () => { Storage.prototype.setItem = write }
    Storage.prototype.setItem = function(key, value) {
      if (key === 'yaagvi_progress_v1') throw Error('Synthetic profile storage failure')
      return write.call(this, key, value)
    }
  })
  await retryOffer.getByRole('button', { name: /Keep in Review child/ }).click()
  await expect(retryOffer.getByRole('alert')).toContainText('The copy could not be saved')
  assert.ok(await page.evaluate(() => localStorage.getItem('bloom_guest_story_adventure_v1')))
  await expect(page.locator('.child-guest-kept')).toHaveCount(0)
  await page.evaluate(() => window.restoreStorageWrites())
  await retryOffer.getByRole('button', { name: /Keep in Review child/ }).click()
  await expect(retryOffer).toHaveCount(0)
  await expect(page.locator('.child-guest-kept')).toContainText('Saved.')
  const retried = await page.evaluate(() => ({ profile: JSON.parse(localStorage.getItem('yaagvi_progress_v1')), guest: localStorage.getItem('bloom_guest_story_adventure_v1') }))
  assert.equal(retried.profile.storyAdventure.beat, 2)
  assert.equal(retried.guest, null)

  assert.deepEqual(errors, [])
  console.log('PASS: guest story/shadow/float import, explicit consent, journal/resume/reload, skip, and failed device save retains original until successful retry.')
} finally { await browser.close() }
