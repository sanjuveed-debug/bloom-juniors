import { normalizeFloatDiscovery } from './floatDiscovery.js'
import { normalizeShadowDiscovery } from './shadowDiscovery.js'
import { normalizeMixingLab } from './mixingLab.js'
import { normalizePicnicProgress } from './picnicProgress.js'
import { PRACTICE_IDS, normalizePractice } from './foundationPractice.js'
import { normalizeStoryAdventure } from './storyAdventure.js'

// "Next:" on a Little Stars (4-6) finish screen offers a different kind of
// activity, as the 3-4 and 7-9 apps do: one not played today, the one least
// recently played first. Reading, sounds, numbers and discovery alternate in
// this order when nothing has been played yet.
export const EARLY_NEXT_ORDER = [
  'phonics', 'shadow-discovery', 'number-bonds', 'story', 'word-builder', 'float-discovery',
  'math', 'reading-practice', 'mixing-lab', 'shapes', 'logic', 'picnic',
]

function lastPlayed(progress, id) {
  const sessions = Array.isArray(progress.sessions) ? progress.sessions : []
  let last = 0
  for (const session of sessions) if (session?.module === id && Number(session.date) > last) last = Number(session.date)
  const stateTime = PRACTICE_IDS.includes(id) ? normalizePractice(progress.foundationPractice?.[id], id).updatedAt
    : id === 'float-discovery' ? normalizeFloatDiscovery(progress.floatDiscovery).updatedAt
    : id === 'shadow-discovery' ? normalizeShadowDiscovery(progress.shadowDiscovery).updatedAt
    : id === 'mixing-lab' ? normalizeMixingLab(progress.mixingLab).updatedAt
    : id === 'picnic' ? normalizePicnicProgress(progress.picnic).updatedAt
    : id === 'story' ? normalizeStoryAdventure(progress.storyAdventure).updatedAt
    : Number(progress[id]?.lastPlayedAt) || 0
  return Math.max(last, Number(stateTime) || 0)
}

export function pickNextEarly(progress = {}, currentId, now = new Date()) {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const options = EARLY_NEXT_ORDER.filter(id => id !== currentId)
    .map((id, order) => ({ id, order, last: lastPlayed(progress, id) }))
  const notToday = options.filter(option => option.last < startOfToday)
  const pool = notToday.length ? notToday : options
  pool.sort((a, b) => a.last - b.last || a.order - b.order)
  return pool[0]?.id || null
}
