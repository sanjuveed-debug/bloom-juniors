import { getWeeklyBloomAdventureView } from './weeklyBloomAdventure.js'
import { isValidReturnTarget } from './returnDeepLink.js'
import { getFoundationSeasonMapState } from './wonderWhy.js'
import { getFoundationSeasonWeekByLesson } from '../data/foundationSeasonCurriculum.js'
import { normalizeStoryAdventure, STORY_BEATS } from './storyAdventure.js'
import { normalizeShadowDiscovery } from './shadowDiscovery.js'
import { resumeDiscovery } from './resumeDiscovery.js'
import { normalizeCollection, COLLECTION_ADVENTURES } from './collectionAdventure.js'
import { normalizeMarket } from './marketMission.js'
import { getZonedDateTime, normalizeReturnReminder } from './returnReminder.js'

const FALLBACK_MODULES = {
  toddler: [
    { id: 'alphabet', label: 'Letter Tree' },
    { id: 'numbers', label: 'Counting Falls' },
    { id: 'animals', label: 'Animal Jungle' },
  ],
  early: [
    { id: 'phonics', label: 'Sound Pop' },
    { id: 'math', label: 'Number World' },
    { id: 'story', label: 'Story Room' },
  ],
  junior: [
    { id: 'reading', label: 'Story Ruins' },
    { id: 'timestables', label: 'Number Castle' },
    { id: 'science', label: 'Science Lab' },
  ],
}

function cleanName(value) {
  return String(value || 'Your child').trim().slice(0, 40) || 'Your child'
}

function pickFallback(progress, ageGroup) {
  const modules = FALLBACK_MODULES[ageGroup] || FALLBACK_MODULES.early
  return [...modules].sort((left, right) => {
    const leftDate = String(progress[left.id]?.lastPlayedDate || '')
    const rightDate = String(progress[right.id]?.lastPlayedDate || '')
    if (leftDate !== rightDate) return leftDate.localeCompare(rightDate)
    return (Number(progress[left.id]?.played) || 0) - (Number(progress[right.id]?.played) || 0)
  })[0]
}

function variantIndex(seed, count) {
  const value = String(seed || '')
    .split('')
    .reduce((total, character) => (total * 31 + character.charCodeAt(0)) >>> 0, 7)
  return value % count
}

export function buildPersonalizedReminder({ progress = {}, profile = {}, now = new Date() }) {
  const ageGroup = ['toddler', 'early', 'junior'].includes(profile.age_group)
    ? profile.age_group
    : 'early'
  const name = cleanName(profile.name)
  const reminderDate = getZonedDateTime(now, normalizeReturnReminder(progress.returnReminder).timezone).date
  const foundation = getFoundationSeasonMapState(progress, reminderDate)
  const hasStartedFoundation = foundation.completed > 0 && !foundation.complete
  if (hasStartedFoundation && foundation.canContinue && foundation.nextLesson) {
    const nextMeta = getFoundationSeasonWeekByLesson(foundation.nextLesson.id) || foundation.currentWeek
    return {
      profileId: profile.id || '',
      title: `A new question is ready for ${name}`,
      body: `${foundation.nextLesson.shortQuestion} Continue Week ${nextMeta.weekNumber} in Bloom.`,
      target: 'wonderwhy',
      moduleLabel: 'Foundation Season',
      content: `foundation_${ageGroup}_week${nextMeta.weekNumber}_day${nextMeta.dayNumber}`,
      chapter: nextMeta.title,
    }
  }
  const lastSession = (Array.isArray(progress.sessions) ? progress.sessions : []).reduce((last, session) => Math.max(last, Number(session?.date) || 0), 0)
  if (ageGroup === 'toddler') {
    const picnic = normalizeCollection(progress.collectionAdventures?.tiny, 'tiny')
    if (Number.isFinite(picnic.updatedAt) && picnic.updatedAt > 0 && picnic.updatedAt >= lastSession && picnic.state.phase !== 'complete') return {
      profileId: profile.id || '', title: 'Your picnic shapes are saved',
      body: `Pick up your picnic shapes at turn ${picnic.state.round + 1} of ${COLLECTION_ADVENTURES.tiny.rounds.length}, when you are ready.`,
      target: 'tiny-picnic', moduleLabel: 'Picnic shapes', content: 'resume_toddler_picnic_shapes', chapter: '',
    }
  }
  if (ageGroup === 'junior') {
    const market = normalizeMarket(progress.marketMission)
    if (Number.isFinite(market.updatedAt) && market.updatedAt > 0 && market.updatedAt >= lastSession && market.state.phase !== 'complete') return {
      profileId: profile.id || '', title: 'Your market plan is saved',
      body: {
        plan: 'Your basket is saved. Keep planning for four friends, when you are ready.',
        total: 'Your basket is saved. Pick up at its total cost, when you are ready.',
        change: 'Your basket is saved. Find how many coins are left, when you are ready.',
        reason: 'Your plan is saved. Finish explaining your choice, when you are ready.',
      }[market.state.phase],
      target: 'market', moduleLabel: 'The picnic budget', content: 'resume_junior_picnic_budget', chapter: '',
    }
  }
  if (ageGroup === 'early') {
    const story = normalizeStoryAdventure(progress.storyAdventure)
    const shadow = normalizeShadowDiscovery(progress.shadowDiscovery)
    const resume = resumeDiscovery(progress)
    if (resume?.id === 'story' && story.updatedAt >= lastSession) return {
      profileId: profile.id || '',
      title: 'Bumi kept your place', body: `Continue Bumi's shadow story at scene ${story.beat + 1} of ${STORY_BEATS.length}, when you are ready.`,
      target: 'story', moduleLabel: 'Bumi’s shadow story', content: 'resume_early_giant_shadow', chapter: '',
    }
    if (story.report && (!resume || resume.id === 'shadow-discovery') && shadow.phase !== 'complete'
      && Math.max(story.updatedAt, shadow.updatedAt) >= lastSession) return {
      profileId: profile.id || '',
      title: 'A little light. Another discovery.', body: 'Can a little paper shape make a giant shadow? Try the torch with Bumi.',
      target: 'shadow-discovery', moduleLabel: 'Change a shadow', content: 'story_to_shadow_early', chapter: '',
    }
  }
  const weekly = getWeeklyBloomAdventureView(progress, ageGroup, now.getTime())
  const weeklyModule = weekly.chapter?.module
  const module = weeklyModule && isValidReturnTarget(ageGroup, weeklyModule.id)
    ? weeklyModule
    : pickFallback(progress, ageGroup)
  const hasChapter = Boolean(weekly.chapter && weeklyModule?.id === module.id)
  const seed = `${profile.id || name}:${now.toISOString().slice(0, 10)}:${module.id}`
  const variation = variantIndex(seed, 3)

  const copy = {
    toddler: [
      {
        title: `A tiny adventure is ready for ${name}`,
        body: `${module.label} has a new surprise to discover together.`,
      },
      {
        title: `${module.label} is ready`,
        body: `One little learning adventure is waiting for ${name}.`,
      },
      {
        title: `Yaagvi found something new`,
        body: `${name} can continue in ${module.label} when you are ready.`,
      },
    ],
    early: [
      {
        title: hasChapter ? `${weekly.chapter.title} is waiting` : `${module.label} is ready`,
        body: `${name} can continue the Bloom adventure in ${module.label}.`,
      },
      {
        title: `A new clue is ready for ${name}`,
        body: `Continue the adventure with one short ${module.label} activity.`,
      },
      {
        title: `${module.label} has the next clue`,
        body: `${name}'s Bloom adventure is ready to continue.`,
      },
    ],
    junior: [
      {
        title: hasChapter ? `New mission: ${weekly.chapter.title}` : `New mission in ${module.label}`,
        body: `${name} can continue the expedition in ${module.label}.`,
      },
      {
        title: `${module.label} mission ready`,
        body: `The next Bloom Beacon clue is ready for ${name}.`,
      },
      {
        title: `Expedition update for ${name}`,
        body: `Continue the next short challenge in ${module.label}.`,
      },
    ],
  }[ageGroup][variation]

  return {
    profileId: profile.id || '',
    ...copy,
    target: module.id,
    moduleLabel: module.label,
    content: `${hasChapter ? 'weekly' : 'recommended'}_${ageGroup}_v${variation + 1}_${module.id}`,
    chapter: hasChapter ? weekly.chapter.title : '',
  }
}

export function buildReminderDeepLink(recommendation, source = 'return_push') {
  const params = new URLSearchParams({
    app: '1',
    target: recommendation.target,
    utm_source: source,
    utm_medium: source === 'return_push' || source === 'push_test' ? 'push' : 'email',
    utm_content: recommendation.content,
  })
  if (recommendation.profileId) params.set('profile', recommendation.profileId)
  return `${source === 'return_push' || source === 'push_test' ? '/' : 'https://bloomjuniors.com/'}?${params.toString()}`
}
