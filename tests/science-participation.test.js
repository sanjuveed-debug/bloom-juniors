import test from 'node:test'
import assert from 'node:assert/strict'
import { sessionAccuracy, averageSessionAccuracy, isUnscoredSession } from '../src/utils/sessionAccuracy.js'
import { recordAdaptiveSession } from '../src/utils/adaptiveLearning.js'
import { buildParentProgressStory } from '../src/utils/parentProgressStory.js'
import { buildCohortInsights } from '../src/utils/cohortInsights.js'
import { buildDigestPayload } from '../src/utils/weeklyDigest.js'
import { buildDigestHtml } from '../functions/api/weekly-digest.js'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
import vm from 'node:vm'

test('guided science completion is participation while genuine Junior science answers remain assessed', () => {
  const date = Date.now()
  const inquiry = { module: 'science', foundationLessonId: 'science-sky-blue', total: 1, correct: 1, accuracy: 100, stars: 2, date }
  const quiz = { module: 'science', total: 10, correct: 7, accuracy: 70, stars: 3, date }
  const before = JSON.stringify(inquiry)
  assert.equal(sessionAccuracy(inquiry), null)
  assert.equal(sessionAccuracy(quiz), 70)
  assert.equal(averageSessionAccuracy([inquiry, quiz]), 70)
  assert.equal(JSON.stringify(inquiry), before)
  const progress = { sessions: [inquiry], science: { lastAccuracy: 100, played: 1 }, learningJourney: { skills: { science: { mastery: 100, attempts: 1 } } } }
  assert.equal(recordAdaptiveSession(progress, 'science', inquiry), progress)
  const report = buildParentProgressStory(progress, 'Synthetic child', 'early', date)
  assert.equal(report.current.sessions, 1)
  assert.equal(report.current.accuracy, null)
  assert.equal(report.skills.strongest, null)
  assert.notEqual(report.skills.developing?.id, 'science')
  const insights = buildCohortInsights([{ ageGroup: 'early', progress }, { ageGroup: 'junior', progress: { sessions: [quiz] } }])
  assert.equal(insights.sessions28, 2)
  assert.equal(insights.accuracy28, 70)
  assert.equal(insights.areas.find(area => area.id === 'utw').accuracy, 70)
  const digest = buildDigestPayload({ progress, profileName: 'Synthetic child', parentEmail: 'parent@example.test' })
  assert.equal(digest.modules[0].accuracy, null)
})

test('Early legacy skill totals cannot outrank assessed maths; Junior science remains a skill', () => {
  const date = Date.now()
  const science = { module: 'science', total: 1, correct: 1, accuracy: 100, date }
  const math = { module: 'math', total: 10, correct: 8, date }
  const progress = { sessions: [science, math], learningJourney: { skills: { science: { attempts: 20, mastery: 100 }, math: { attempts: 10, mastery: 80 } } } }
  const before = JSON.stringify(progress)
  assert.equal(sessionAccuracy(science, 'early'), null)
  const early = buildParentProgressStory(progress, 'Synthetic child', 'early', date)
  assert.equal(early.current.accuracy, 80)
  assert.equal(early.skills.strongest.id, 'math')
  assert.notEqual(early.skills.developing?.id, 'science')
  assert.equal(buildParentProgressStory(progress, 'Synthetic child', 'junior', date).skills.strongest.id, 'science')
  assert.equal(recordAdaptiveSession({}, 'science', { total: 10, correct: 7 }).learningJourney.skills.science.attempts, 10)
  assert.equal(sessionAccuracy({ ...science, foundationLessonId: 'science-real-quiz' }, 'junior'), 100)
  assert.equal(JSON.stringify(progress), before)
})

test('email rendering rejects cached Wonder Lab scores and retains distinctly labelled Junior science', () => {
  const progress = { sessions: [{ module: 'science', total: 10, correct: 7, accuracy: 70, stars: 2, date: Date.now() }] }
  const early = buildDigestPayload({ progress, profileName: 'Synthetic child', parentEmail: 'parent@example.test' })
  assert.equal(early.modules[0].label, 'Wonder Lab')
  assert.equal(early.modules[0].accuracy, null)
  const legacy = { ...early.modules[0], accuracy: 100 }
  const oldHtml = buildDigestHtml({ ...early, modules: [legacy], topModule: legacy })
  assert.equal(oldHtml.replace(/<[^>]+>/g, '').includes('100%'), false)
  assert.ok(oldHtml.includes('No answer accuracy recorded'))
  const junior = buildDigestPayload({ progress, profileName: 'Synthetic child', parentEmail: 'parent@example.test', ageGroup: 'junior' })
  assert.equal(junior.modules[0].label, 'Science Quest')
  assert.equal(junior.modules[0].accuracy, 70)
  assert.ok(buildDigestHtml(junior).includes('70%'))
})

test('actual classroom pupil overview excludes guided science scores but retains activity', () => {
  const source = readFileSync(new URL('../src/components/ClassroomDashboard.jsx', import.meta.url), 'utf8')
  const node = parse(source, { sourceType: 'module', plugins: ['jsx'] }).program.body.find(node => node.type === 'FunctionDeclaration' && node.id.name === 'getWeeklyStats')
  assert.ok(node)
  const weekly = vm.runInNewContext(`(${source.slice(node.start, node.end)})`, { isUnscoredSession })
  const date = Date.now()
  const guided = { module: 'science', foundationLessonId: 'science-sky-blue', total: 1, correct: 1, stars: 2, date }
  const quiz = { module: 'science', total: 10, correct: 7, stars: 3, date }
  const report = weekly({ sessions: [guided, quiz] })
  assert.equal(report.sessions, 2)
  assert.equal(report.stars, 5)
  assert.equal(report.accuracy, 70)
  assert.equal(weekly({ sessions: [guided] }).accuracy, null)
})
