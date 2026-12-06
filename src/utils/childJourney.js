import { FOUNDATION_MODULE_CATALOG } from './foundationRecommendations.js'
import { normalizeCollection, COLLECTION_ADVENTURES } from './collectionAdventure.js'
import { normalizePicnicProgress } from './picnicProgress.js'
import { normalizeStoryAdventure } from './storyAdventure.js'
import { normalizeMarket } from './marketMission.js'
import { resumeDiscovery } from './resumeDiscovery.js'
import { PRACTICE_ACTIVITIES } from './foundationPractice.js'
import { getMissionTrail } from './bumiMissions.js'

const TRAILS = {
  toddler: ['tiny-picnic', 'alphabet', 'numbers', 'colours', 'animals', 'shapes', 'fruits', 'bodyparts'],
  early: ['picnic', 'basket', 'snacks', 'phonics', 'math', 'shapes', 'story', 'logic', 'float-discovery', 'shadow-discovery', 'mixing-lab', 'tricky'],
  junior: ['market', 'reading', 'timestables', 'spelling', 'exercise'],
}
const SPECIAL_STOPS = {
  picnic: { name: 'The Picnic', note: 'One friend. One plate. A place for everyone.' },
  'float-discovery': { name: 'Will it float?', note: 'Guess. Drop. Discover with Bumi.' },
  'shadow-discovery': { name: 'Change a shadow', note: 'Move the torch. Watch the wall.' },
  'mixing-lab': { name: 'Mixing Lab', note: 'Predict. Mix. Watch what happens.' },
  'tiny-picnic': { name: "Bumi’s picnic shapes", note: 'Find a matching shape with Bumi.', art: 'picnic' },
  market: { name: 'The picnic budget', note: 'Four friends. Twelve coins. Make a plan.', art: 'piggybank' },
}
const COLLECTION_SESSIONS = new Set(['picnic-first', 'market-first', ...Object.keys(COLLECTION_ADVENTURES).map(id => `${id}-first`)])

// Read existing completion evidence; opening a stop never advances the trail.
export function getChildJourney(progress = {}, ageGroup = 'early', activities = []) {
  const age = TRAILS[ageGroup] ? ageGroup : 'early'
  const sessions = (Array.isArray(progress.sessions) ? progress.sessions : []).filter(session =>
    Number.isFinite(Number(session?.date)) && Number(session.date) > 0 && !COLLECTION_SESSIONS.has(session.activityId))
  const completed = id => {
    if (id === 'picnic') return Boolean(normalizePicnicProgress(progress.picnic).state.report)
    if (['basket', 'snacks', 'tiny-picnic'].includes(id)) return Boolean(normalizeCollection(progress.collectionAdventures?.[id === 'tiny-picnic' ? 'tiny' : id], id === 'tiny-picnic' ? 'tiny' : id).state.report)
    if (id === 'market') return Boolean(normalizeMarket(progress.marketMission).state.report)
    if (id === 'story' && normalizeStoryAdventure(progress.storyAdventure).report) return true
    return sessions.some(session => session.module === id)
  }
  const describe = id => {
    const activity = activities.find(item => item.id === id) || COLLECTION_ADVENTURES[id] || PRACTICE_ACTIVITIES[id]
    const catalog = FOUNDATION_MODULE_CATALOG[age].find(item => item.id === id)
    return { id, name: activity?.name || activity?.title || SPECIAL_STOPS[id]?.name || catalog?.label || id,
      note: activity?.note || activity?.idea || SPECIAL_STOPS[id]?.note || 'One little discovery at a time.', art: SPECIAL_STOPS[id]?.art || id }
  }
  const stops = TRAILS[age].map((id, index) => ({ ...describe(id), number: index + 1, done: completed(id) }))
  const resume = age === 'early' ? resumeDiscovery(progress) : null
  const catalogIds=new Set(FOUNDATION_MODULE_CATALOG[age].map(module=>module.id))
  const completedPractice=sessions.filter(session=>catalogIds.has(session.module)).length
  const legacyPlays=FOUNDATION_MODULE_CATALOG[age].reduce((sum,module)=>sum+Math.max(0,Number(progress[module.id]?.played)||0),0)
  const missions=getMissionTrail(progress,age)
  if(missions.stops.some(stop=>stop.resuming||stop.done)||!resume&&(stops.every(stop=>stop.done)||Math.max(completedPractice,legacyPlays)>=3))return {...missions,previouslyExplored:stops.filter(stop=>stop.done).length}
  const current = resume ? { ...describe(resume.id), note: resume.note, resuming: true } : stops.find(stop => !stop.done) || null
  if (current && !current.resuming) {
    const saved = current.id === 'tiny-picnic' ? normalizeCollection(progress.collectionAdventures?.tiny, 'tiny')
      : current.id === 'market' ? normalizeMarket(progress.marketMission) : null
    current.resuming = Boolean(saved?.updatedAt > 0 && saved.state.phase !== 'complete')
  }
  return { stops, current, completed: stops.filter(stop => stop.done).length, total: stops.length }
}

export function getChildJourneyCompletion(progress, ageGroup, module, activities) {
  const journey = getChildJourney({ ...progress, sessions: [...(progress.sessions || []), { module, date: Date.now() }] }, ageGroup, activities)
  return { completed: journey.completed, total: journey.total, nextTitle: journey.current?.name || '', complete: !journey.current, ...(journey.chapter?{chapter:journey.chapter}:{}) }
}
