import test from 'node:test'
import assert from 'node:assert/strict'
import { getReturnDeepLinkTarget, needsReturnProfileChoice, consumeReturnDeepLinkTarget, bindReturnDeepLinkProfile } from '../src/utils/returnDeepLink.js'
import { buildPersonalizedReminder, buildReminderDeepLink } from '../src/utils/personalizedReminder.js'
import { completeWonderDiscovery } from '../src/utils/wonderWhy.js'

const profiles = [{ id: 'child-a', name: 'Synthetic A', ageGroup: 'early' }, { id: 'child-b', name: 'Synthetic B', ageGroup: 'early' }, { id: 'older', ageGroup: 'junior' }]
test('recipient-bound targets cannot be consumed for another child, another age or no profile', () => {
  const query = '?app=1&target=story&profile=child-a'
  assert.equal(getReturnDeepLinkTarget('early', query, 'child-b'), '')
  assert.equal(getReturnDeepLinkTarget('early', query), '')
  assert.equal(getReturnDeepLinkTarget('junior', query, 'child-a'), '')
  assert.equal(getReturnDeepLinkTarget('early', query, 'child-a'), 'story')
  assert.equal(getReturnDeepLinkTarget('early', '?target=story&profile=', ''), '')
})

test('selection uses only available account profiles, including delayed/unknown/legacy/classroom cases', () => {
  assert.equal(needsReturnProfileChoice(profiles, 'child-b', false, '?target=story&profile=child-a'), true)
  assert.equal(needsReturnProfileChoice(profiles, 'child-a', false, '?target=story&profile=child-a'), false)
  assert.equal(needsReturnProfileChoice([], 'child-a', false, '?target=story&profile=child-a'), true)
  assert.equal(needsReturnProfileChoice(profiles, 'child-b', false, '?target=story&profile=other-family'), true)
  assert.equal(needsReturnProfileChoice(profiles, 'child-a', false, '?target=reading&profile=child-a'), true)
  assert.equal(needsReturnProfileChoice(profiles, 'child-a', false, '?target=story'), true)
  assert.equal(needsReturnProfileChoice([profiles[0]], 'child-a', false, '?target=story'), true, 'an older link does not prove the recipient even when only one cached profile is loaded')
  assert.equal(needsReturnProfileChoice(profiles, 'child-a', true, '?target=story&profile=child-a'), true)
  assert.equal(needsReturnProfileChoice(profiles, 'child-a', false, '?target=not-an-activity'), true)
  assert.equal(needsReturnProfileChoice(profiles, 'child-a', false, '?app=1'), false)
})

test('all personalized recommendation branches carry an opaque profile binding into email/push links', () => {
  for (const progress of [{}, { storyAdventure: { beat: 2, mode: 'watch', updatedAt: 100 } }, { storyAdventure: { complete: true, beat: 7, updatedAt: 100, report: { id: 'bumi-giant-shadow', at: 100, mode: 'watch' } } },
    { wonderWhy: completeWonderDiscovery({}, 'leaves-green-v1', { completedAt: Date.parse('2026-07-24T10:00:00Z'), completedDate: '2026-07-24' }).state },
  ]) {
    const recommendation = buildPersonalizedReminder({ progress, profile: { id: 'child-a', name: 'Not in URL', age_group: 'early' }, now: new Date('2026-07-25T12:00:00Z') })
    for (const source of ['return_push', 'push_test', 'return_reminder']) {
      const url = new URL(buildReminderDeepLink(recommendation, source), 'https://bloomjuniors.com')
      assert.equal(url.searchParams.get('profile'), 'child-a')
      assert.equal(url.searchParams.get('target'), recommendation.target)
      assert.equal([...url.searchParams.values()].some(value => value.includes('Not in URL')), false)
    }
  }
})

test('consuming a matching link clears routing fields while retaining campaign attribution', () => {
  const originalLocation = globalThis.location, originalHistory = globalThis.history
  let current = new URL('https://bloomjuniors.com/?app=1&target=story&utm_source=return_push')
  globalThis.location = { get href() { return current.href }, get search() { return current.search } }
  globalThis.history = { state: null, replaceState(_state, _title, value) { current = new URL(value, current) } }
  try {
    bindReturnDeepLinkProfile('child-a')
    assert.equal(consumeReturnDeepLinkTarget('early', 'child-b'), '')
    assert.equal(current.searchParams.get('profile'), 'child-a')
    assert.equal(consumeReturnDeepLinkTarget('early', 'child-a'), 'story')
    assert.equal(current.searchParams.has('target'), false)
    assert.equal(current.searchParams.has('profile'), false)
    assert.equal(current.searchParams.get('utm_source'), 'return_push')
  } finally {
    if (originalLocation === undefined) delete globalThis.location; else globalThis.location = originalLocation
    if (originalHistory === undefined) delete globalThis.history; else globalThis.history = originalHistory
  }
})
