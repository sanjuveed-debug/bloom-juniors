import test from 'node:test'
import assert from 'node:assert/strict'

import {
  buildPersonalizedReminder,
  buildReminderDeepLink,
} from '../src/utils/personalizedReminder.js'
import {
  getReturnDeepLinkTarget,
  isValidReturnTarget,
} from '../src/utils/returnDeepLink.js'
import { completeWonderDiscovery } from '../src/utils/wonderWhy.js'
import { applyStoryAdventure } from '../src/utils/storyAdventure.js'
import { applyShadowDiscovery, SHADOW_ROUNDS } from '../src/utils/shadowDiscovery.js'
import { applyFloatDiscovery } from '../src/utils/floatDiscovery.js'
import { applyCollectionAction, COLLECTION_ADVENTURES } from '../src/utils/collectionAdventure.js'
import { applyMarketAction, marketTotals, marketReasons } from '../src/utils/marketMission.js'
import { reminderHtml } from '../functions/api/daily-reminders.js'

test('personalized reminder prefers the next valid weekly chapter', () => {
  const reminder = buildPersonalizedReminder({
    profile: { id: 'child-1', name: 'Ava', age_group: 'early' },
    progress: { weeklyBloomAdventure: { chapter: 2, ageGroup: 'early' } },
    now: new Date('2026-07-25T12:00:00Z'),
  })

  assert.equal(reminder.target, 'story')
  assert.equal(reminder.moduleLabel, 'Story Tree')
  assert.equal(reminder.chapter, 'The Story Leaf')
  assert.match(reminder.content, /^weekly_early_v[1-3]_story$/)
  assert.ok(reminder.title.length <= 80)
  assert.ok(reminder.body.length <= 140)
})

test('personalized reminder falls back when a weekly module is not a safe deep link', () => {
  const reminder = buildPersonalizedReminder({
    profile: { id: 'child-2', name: 'Sam', age_group: 'early' },
    progress: { weeklyBloomAdventure: { chapter: 4, ageGroup: 'early' } },
    now: new Date('2026-07-25T12:00:00Z'),
  })

  assert.equal(reminder.target, 'phonics')
  assert.equal(reminder.chapter, '')
  assert.match(reminder.content, /^recommended_early_v[1-3]_phonics$/)
})

test('a child in a Foundation Season receives the next question as the return reason', () => {
  const wonderWhy = completeWonderDiscovery({}, 'leaves-green-v1', {
    completedAt: new Date('2026-07-24T10:00:00Z').getTime(),
    completedDate: '2026-07-24',
  }).state
  const reminder = buildPersonalizedReminder({
    profile: { id: 'child-3', name: 'Mia', age_group: 'early' },
    progress: { wonderWhy },
    now: new Date('2026-07-25T12:00:00Z'),
  })

  assert.equal(reminder.target, 'wonderwhy')
  assert.equal(reminder.moduleLabel, 'Foundation Season')
  assert.equal(reminder.chapter, 'How Our World Works')
  assert.match(reminder.body, /Why does the Sun look orange at sunset/)
  assert.match(reminder.content, /^foundation_early_week1_day2$/)
})

test('a lesson completed today does not advertise tomorrow\'s locked Foundation question as ready', () => {
  const wonderWhy = completeWonderDiscovery({}, 'leaves-green-v1', {
    completedAt: new Date('2026-07-25T10:00:00Z').getTime(), completedDate: '2026-07-25',
  }).state
  const reminder = buildPersonalizedReminder({ progress: { wonderWhy }, profile: { age_group: 'early' }, now: new Date('2026-07-25T12:00:00Z') })
  assert.notEqual(reminder.target, 'wonderwhy')
  assert.ok(isValidReturnTarget('early', reminder.target))
})

test('Foundation reminder availability follows the saved child timezone across UTC midnight', () => {
  const wonderWhy = completeWonderDiscovery({}, 'leaves-green-v1', { completedAt: Date.parse('2026-07-24T14:00:00Z'), completedDate: '2026-07-24' }).state
  const recommendAt = (timezone, now) => buildPersonalizedReminder({
    progress: { wonderWhy, returnReminder: { timezone } }, profile: { age_group: 'early' }, now: new Date(now),
  })
  assert.equal(recommendAt('Asia/Dubai', '2026-07-24T20:30:00Z').target, 'wonderwhy', 'the next day has begun for this child')
  assert.notEqual(recommendAt('Pacific/Honolulu', '2026-07-25T04:30:00Z').target, 'wonderwhy', 'it is still the completed day for this child')
})

function savedPicnic() {
  let progress = applyCollectionAction({}, 'tiny', { type: 'CHOOSE', index: COLLECTION_ADVENTURES.tiny.rounds[0].targets.indexOf(1) }, 100)
  return applyCollectionAction(progress, 'tiny', { type: 'NEXT' }, 101)
}
function savedMarket() {
  let progress = {}
  for (const id of ['apple', 'water']) for (let n = 0; n < 4; n++) progress = applyMarketAction(progress, { type: 'QUANTITY', id, delta: 1 }, 100)
  progress = applyMarketAction(progress, { type: 'CHECK_PLAN' }, 101)
  progress = applyMarketAction(progress, { type: 'HELP' }, 102)
  return applyMarketAction(progress, { type: 'ANSWER', value: '7' }, 103)
}
const recommend = (progress, age_group) => buildPersonalizedReminder({ progress, profile: { id: 'child-return', name: 'Explorer', age_group } })
test('an unfinished Tiny picnic receives a scoped link to its saved turn', () => {
  const progress = savedPicnic(), before = structuredClone(progress)
  const reminder = recommend(progress, 'toddler')
  assert.equal(reminder.target, 'tiny-picnic')
  assert.match(reminder.body, /turn 2 of 4/)
  assert.equal(reminder.moduleLabel, 'Picnic shapes')
  assert.equal(reminder.chapter, '')
  const search = new URL(buildReminderDeepLink(reminder, 'return_reminder')).search
  assert.equal(getReturnDeepLinkTarget('toddler', search, 'child-return'), 'tiny-picnic')
  assert.equal(getReturnDeepLinkTarget('toddler', search, 'other-child'), '')
  assert.equal(isValidReturnTarget('early', 'tiny-picnic'), false)
  assert.equal(isValidReturnTarget('junior', 'tiny-picnic'), false)
  const html = reminderHtml({ recommendation: reminder })
  assert.ok(html.includes(reminder.body))
  assert.match(html, /target=tiny-picnic/)
  assert.match(html, /profile=child-return/)
  assert.deepEqual(progress, before)
})
test('a saved Junior market plan receives its own return link with the current step', () => {
  const progress = savedMarket(), before = structuredClone(progress)
  const reminder = recommend(progress, 'junior')
  assert.equal(reminder.target, 'market')
  assert.equal(reminder.moduleLabel, 'The picnic budget')
  assert.match(reminder.body, /total cost/)
  const search = new URL(buildReminderDeepLink(reminder, 'return_reminder')).search
  assert.equal(getReturnDeepLinkTarget('junior', search, 'child-return'), 'market')
  assert.equal(getReturnDeepLinkTarget('junior', search, 'other-child'), '')
  assert.equal(isValidReturnTarget('toddler', 'market'), false)
  assert.equal(isValidReturnTarget('early', 'market'), false)
  const html = reminderHtml({ recommendation: reminder })
  assert.ok(html.includes(reminder.body))
  assert.match(html, /target=market/)
  assert.match(html, /profile=child-return/)
  assert.deepEqual(progress, before)
  const planning = applyMarketAction({}, { type: 'QUANTITY', id: 'apple', delta: 1 }, 100)
  assert.match(recommend(planning, 'junior').body, /Keep planning/)
  const cost = marketTotals(progress.marketMission.state.counts).cost
  let next = applyMarketAction(progress, { type: 'ANSWER', value: String(cost) }, 104)
  next = applyMarketAction(next, { type: 'CHECK' }, 105)
  assert.match(recommend(next, 'junior').body, /coins are left/)
  next = applyMarketAction(next, { type: 'ANSWER', value: String(12 - cost) }, 106)
  next = applyMarketAction(next, { type: 'CHECK' }, 107)
  assert.match(recommend(next, 'junior').body, /explaining your choice/)
})
test('completed or superseded home activities do not get unfinished-work reminders, while a replay can resume', () => {
  let tiny = savedPicnic()
  assert.notEqual(recommend({ ...tiny, sessions: [{ module: 'alphabet', date: 200 }] }, 'toddler').target, 'tiny-picnic')
  for (let round = 1; round < 4; round++) {
    tiny = applyCollectionAction(tiny, 'tiny', { type: 'CHOOSE', index: COLLECTION_ADVENTURES.tiny.rounds[round].targets.indexOf(1) }, 210 + round * 2)
    tiny = applyCollectionAction(tiny, 'tiny', { type: 'NEXT' }, 211 + round * 2)
  }
  assert.notEqual(recommend(tiny, 'toddler').target, 'tiny-picnic')
  tiny = applyCollectionAction(tiny, 'tiny', { type: 'REPLAY' }, 300)
  assert.equal(recommend(tiny, 'toddler').target, 'tiny-picnic')
  assert.ok(tiny.collectionAdventures.tiny.state.report)
  let market = savedMarket()
  assert.notEqual(recommend({ ...market, sessions: [{ module: 'reading', date: 200 }] }, 'junior').target, 'market')
  const cost = marketTotals(market.marketMission.state.counts).cost
  market = applyMarketAction(market, { type: 'ANSWER', value: String(cost) }, 210)
  market = applyMarketAction(market, { type: 'CHECK' }, 211)
  market = applyMarketAction(market, { type: 'ANSWER', value: String(12 - cost) }, 212)
  market = applyMarketAction(market, { type: 'CHECK' }, 213)
  market = applyMarketAction(market, { type: 'FINISH', reason: marketReasons(market.marketMission.state.counts)[0].id }, 214)
  assert.notEqual(recommend(market, 'junior').target, 'market')
  market = applyMarketAction(market, { type: 'REPLAY' }, 300)
  assert.equal(recommend(market, 'junior').target, 'market')
  assert.ok(market.marketMission.state.report)
})
test('active Foundation Season work keeps priority over picnic and market reminders', () => {
  const wonderWhy = completeWonderDiscovery({}, 'leaves-green-v1', { completedAt: 100, completedDate: '2026-12-02' }).state
  assert.equal(recommend({ ...savedPicnic(), wonderWhy }, 'toddler').target, 'wonderwhy')
  assert.equal(recommend({ ...savedMarket(), wonderWhy }, 'junior').target, 'wonderwhy')
})

test('unstarted, invalid and non-finite saved home activity dates are not resume evidence', () => {
  for (const updatedAt of [0, 'invalid', Infinity]) {
    const tiny = savedPicnic(), market = savedMarket()
    tiny.collectionAdventures.tiny.updatedAt = updatedAt
    market.marketMission.updatedAt = updatedAt
    assert.notEqual(recommend(tiny, 'toddler').target, 'tiny-picnic')
    assert.notEqual(recommend(market, 'junior').target, 'market')
  }
  assert.notEqual(recommend({ collectionAdventures: { tiny: { updatedAt: 100, state: {} } } }, 'toddler').target, 'tiny-picnic')
  assert.notEqual(recommend({ marketMission: { updatedAt: 100, state: {} } }, 'junior').target, 'market')
})

test('return deep links accept only modules available to the selected age', () => {
  assert.equal(getReturnDeepLinkTarget('toddler', '?target=alphabet'), 'alphabet')
  assert.equal(getReturnDeepLinkTarget('toddler', '?target=reading'), '')
  assert.equal(getReturnDeepLinkTarget('early', '?target=phonics'), 'phonics')
  assert.equal(getReturnDeepLinkTarget('early', '?target=science'), '')
  assert.equal(getReturnDeepLinkTarget('junior', '?target=reading'), 'reading')
  assert.equal(getReturnDeepLinkTarget('toddler', '?target=wonderwhy'), 'wonderwhy')
  assert.equal(getReturnDeepLinkTarget('early', '?target=wonderwhy'), 'wonderwhy')
  assert.equal(getReturnDeepLinkTarget('junior', '?target=wonderwhy'), 'wonderwhy')
  assert.equal(isValidReturnTarget('junior', 'games'), false)
})

test('reminder links preserve the safe target and measurable copy variant', () => {
  const recommendation = {
    target: 'phonics',
    content: 'weekly_early_v2_phonics',
  }
  assert.equal(
    buildReminderDeepLink(recommendation, 'return_push'),
    '/?app=1&target=phonics&utm_source=return_push&utm_medium=push&utm_content=weekly_early_v2_phonics',
  )
  assert.equal(
    buildReminderDeepLink(recommendation, 'return_reminder'),
    'https://bloomjuniors.com/?app=1&target=phonics&utm_source=return_reminder&utm_medium=email&utm_content=weekly_early_v2_phonics',
  )
})

test('a recent story resumes its saved scene, then connects to the real shadow lab', () => {
  let progress = applyStoryAdventure({}, { type: 'START', mode: 'watch' }, 100)
  progress = applyStoryAdventure(progress, { type: 'NEXT' }, 101)
  const recommend = state => buildPersonalizedReminder({ progress: state, profile: { age_group: 'early' } })
  assert.equal(recommend(progress).target, 'story')
  assert.match(recommend(progress).body, /scene 2 of 8/)
  for (let beat = 1; beat < 8; beat++) progress = applyStoryAdventure(progress, { type: 'NEXT' }, 200 + beat)
  assert.equal(recommend(progress).target, 'shadow-discovery')
  assert.equal(recommend(progress).moduleLabel, 'Change a shadow')
  const url = buildReminderDeepLink(recommend(progress))
  assert.equal(getReturnDeepLinkTarget('early', url.split('?')[1]), 'shadow-discovery')
  assert.equal(isValidReturnTarget('toddler', 'shadow-discovery'), false)
  assert.equal(isValidReturnTarget('junior', 'shadow-discovery'), false)
  assert.notEqual(recommend({ ...progress, sessions: [{ module: 'phonics', date: 999 }] }).target, 'shadow-discovery', 'newer learning takes precedence')
  const exploring = applyFloatDiscovery(progress, { type: 'PREDICT', floats: true }, 400)
  assert.notEqual(recommend(exploring).content, 'story_to_shadow_early', 'another unfinished discovery is not displaced')
  let at = 500
  for (const round of SHADOW_ROUNDS) {
    progress = applyShadowDiscovery(progress, { type: 'PREDICT', prediction: round.choices[0] }, at++)
    progress = applyShadowDiscovery(progress, round.id === 'off' ? { type: 'OFF' } : { type: 'MOVE', position: round.target }, at++)
    progress = applyShadowDiscovery(progress, { type: 'NEXT' }, at++)
  }
  assert.notEqual(recommend(progress).target, 'shadow-discovery', 'completed lab leaves the story follow-up')
})
