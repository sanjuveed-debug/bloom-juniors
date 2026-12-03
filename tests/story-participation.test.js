import test from 'node:test'
import { getChildJourneyCompletion } from '../src/utils/childJourney.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { parse } from '@babel/parser'
import { recordAdaptiveSession } from '../src/utils/adaptiveLearning.js'
import { sessionAccuracy, averageSessionAccuracy, isUnscoredModule } from '../src/utils/sessionAccuracy.js'
import { buildParentProgressStory } from '../src/utils/parentProgressStory.js'
import { buildDigestPayload } from '../src/utils/weeklyDigest.js'
import { buildEarlyPersonalisedStory } from '../src/utils/personalisedStories.js'
import { buildDigestHtml } from '../functions/api/weekly-digest.js'
import { buildCohortInsights } from '../src/utils/cohortInsights.js'

test('legacy story scores cannot become accuracy, mastery, strongest/weakest skill or a personalised skill frontier', () => {
  const at = Date.now()
  const progress = { sessions: [
    { module: 'story', total: 6, correct: 6, accuracy: 100, stars: 3, date: at },
    { module: 'math', total: 10, correct: 8, accuracy: 80, stars: 3, date: at - 1 },
  ], story: { lastAccuracy: 100 }, learningJourney: { skills: { story: { attempts: 100, mastery: 1 }, math: { attempts: 10, mastery: 80 } } } }
  const before = JSON.stringify(progress)
  assert.equal(sessionAccuracy(progress.sessions[0]), null)
  assert.equal(averageSessionAccuracy(progress.sessions), 80)
  assert.equal(recordAdaptiveSession(progress, 'story', { total: 6, correct: 6 }), progress)
  const report = buildParentProgressStory(progress, 'Synthetic child', 'early', at)
  assert.equal(report.current.sessions, 2)
  assert.equal(report.current.stars, 6)
  assert.equal(report.current.accuracy, 80)
  assert.equal(report.skills.strongest.id, 'math')
  assert.notEqual(report.skills.developing.id, 'story')
  const highLegacy = { ...progress, learningJourney: { skills: { ...progress.learningJourney.skills, story: { attempts: 100, mastery: 100 } } } }
  assert.equal(buildParentProgressStory(highLegacy, 'Synthetic child', 'early', at).skills.strongest.id, 'math')
  const digest = buildDigestPayload({ progress, profileName: 'Synthetic child', parentEmail: 'parent@example.test' })
  assert.equal(digest.modules.find(module => module.label === 'Story Room').accuracy, null)
  const legacyModule = { ...digest.modules.find(module => module.label === 'Story Room'), accuracy: 100 }
  const legacyHtml = buildDigestHtml({ ...digest, modules: [legacyModule], topModule: legacyModule })
  assert.equal(legacyHtml.replace(/<[^>]+>/g, '').includes('100%'), false, 'cached client reports cannot restore a false story score')
  assert.ok(legacyHtml.includes('No answer accuracy recorded'))
  assert.equal(buildEarlyPersonalisedStory(progress).frontierSkill, 'math')
  assert.equal(JSON.stringify(progress), before, 'existing history and earned rewards are preserved')
})

test('teacher weekly, curriculum-area and termly accuracy exclude story pages while retaining engagement', () => {
  const date = Date.now()
  const insights = buildCohortInsights([{ ageGroup: 'early', progress: { totalStars: 6, sessions: [
    { module: 'story', total: 6, correct: 6, accuracy: 100, date },
    { module: 'phonics', total: 10, correct: 8, accuracy: 80, date },
  ] } }])
  assert.equal(insights.sessions28, 2)
  assert.equal(insights.accuracy28, 80)
  assert.equal(insights.weeks.at(-1).accuracy, 80)
  const literacy = insights.areas.find(area => area.id === 'lit')
  assert.equal(literacy.sessions, 2)
  assert.equal(literacy.accuracy, 80)
  const onlyStory = buildCohortInsights([{ progress: { sessions: [{ module: 'story', total: 6, correct: 6, date }] } }])
  assert.equal(onlyStory.accuracy28, null)
  assert.equal(onlyStory.areas.find(area => area.id === 'lit').accuracy, null)
})

test('legacy exercise timers remain participation across parent, teacher and email reports', () => {
  const date = Date.now()
  const progress = { totalStars: 5, sessions: [{ module: 'exercise', total: 8, correct: 8, accuracy: 100, stars: 5, date }],
    exercise: { lastAccuracy: 100 }, learningJourney: { skills: { exercise: { attempts: 8, mastery: 100 } } } }
  assert.equal(sessionAccuracy(progress.sessions[0]), null)
  assert.equal(recordAdaptiveSession(progress, 'exercise', { total: 8, correct: 8 }), progress)
  const story = buildParentProgressStory(progress, 'Synthetic child', 'early', date)
  assert.equal(story.current.sessions, 1)
  assert.equal(story.current.stars, 5)
  assert.equal(story.current.accuracy, null)
  assert.equal(story.skills.strongest, null)
  const digest = buildDigestPayload({ progress, profileName: 'Synthetic child', parentEmail: 'parent@example.test' })
  assert.equal(digest.modules[0].accuracy, null)
  const legacy = { ...digest.modules[0], accuracy: 100 }
  assert.equal(buildDigestHtml({ ...digest, modules: [legacy], topModule: legacy }).replace(/<[^>]+>/g, '').includes('100%'), false)
  const insights = buildCohortInsights([{ ageGroup: 'early', progress }])
  assert.equal(insights.accuracy28, null)
  assert.equal(insights.areas.find(area => area.id === 'pd').accuracy, null)
})

function actualHandler(path, name) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8')
  let callback
  const visit = node => {
    if (!node || typeof node !== 'object') return
    if (node.type === 'VariableDeclarator' && node.id?.name === name) callback = node.init.arguments[0]
    for (const value of Object.values(node)) if (Array.isArray(value)) value.forEach(visit); else if (value && typeof value === 'object') visit(value)
  }
  visit(parse(source, { sourceType: 'module', plugins: ['jsx'] }))
  assert.ok(callback)
  return source.slice(callback.start, callback.end)
}

test('actual library finish records pages explored once without fabricated answers', () => {
  const results = [], timers = [], completedRef = { current: false }
  const finish = vm.runInNewContext(`(${actualHandler('../src/modules/StoryRoom.jsx', 'nextPage')})`, {
    selectedStory: { id: 'synthetic-book', title: 'Synthetic story', pages: [{}, {}, {}] }, page: 2,
    clearStoryTimers() {}, stopSpeaking() {}, speak() {}, foundPhonics: new Set(['cat']), completedRef,
    onAddStars: (...args) => results.push(args), timersRef: { current: [] },
    window: { setTimeout: callback => { timers.push(callback); return timers.length } }, setSelectedStory() {},
  })
  finish(); finish()
  assert.equal(results.length, 1)
  const [module, stars, evidence] = results[0]
  assert.equal(module, 'story')
  assert.equal(stars, 3)
  assert.equal(evidence.pagesViewed, 3)
  assert.equal(evidence.phonicsFound, 1)
  for (const key of ['total', 'correct', 'accuracy']) assert.equal(key in evidence, false)
})

test('actual early-app callback preserves story rewards/history but cannot log or adapt forged reading scores', () => {
  let progress = { totalStars: 0, story: { booksRead: 2, storyStats: {} }, childInterest: {} }
  const sessions = [], events = [], progressRef = { current: progress }
  const complete = vm.runInNewContext(`(${actualHandler('../src/App.jsx', 'handleAddStars')})`, {
    addStars: (module, stars) => { progress.totalStars += stars }, triggerHaptic() {}, trackActivityComplete() {},
    getTodayWorldEvent: () => ({ moduleId: 'math' }), hasAllAccessRef: { current: false }, profileId: 'synthetic',
    formatLocalDate: () => '2026-12-02', canEarnBloomCoin: () => false, progressRef, awardBloomCoin: value => ({ progress: value }),
    update: fn => { progress = fn(progress) }, screenEntryRef: { current: null }, isUnscoredModule,
    logSession: session => sessions.push(session), recordAdaptiveSession: () => { throw Error('Story pages must not adapt reading mastery') },
    recordInterestComplete: value => value, tickChallenge() {}, hasCompletedFirstMission: () => true,
    classroomMode: false, getChildJourneyCompletion, CHILD_ACTIVITIES: [], MONSTERS: [],
    window: { dispatchEvent: event => events.push(event) }, CustomEvent: class { constructor(type, value) { this.type = type; this.detail = value.detail } },
  })
  complete('story', 3, { total: 6, correct: 6, storyId: 'synthetic', storyTitle: 'Synthetic story', pagesViewed: 6, phonicsFound: 2 })
  assert.equal(progress.totalStars, 3)
  assert.equal(progress.story.booksRead, 3)
  assert.equal(progress.story.storyStats.synthetic.readCount, 1)
  assert.equal(sessions[0].pagesViewed, 6)
  assert.equal(sessions[0].storyTitle, 'Synthetic story')
  for (const key of ['total', 'correct', 'accuracy']) assert.equal(key in sessions[0], false)
  const celebration = events.find(event => event.type === 'bloom:game-complete')
  assert.equal('total' in celebration.detail, false)
  assert.equal('correct' in celebration.detail, false)
  complete('exercise', 1, { total: 8, correct: 8, exerciseSequencesPlayed: 1 })
  assert.equal(progress.totalStars, 4)
  assert.equal(sessions[1].exerciseSequencesPlayed, 1)
  for (const key of ['total', 'correct', 'accuracy']) assert.equal(key in sessions[1], false)
  const movement = events.find(event => event.type === 'bloom:game-complete' && event.detail.module === 'exercise')
  assert.equal('correct' in movement.detail, false)
})
