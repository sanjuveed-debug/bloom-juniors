import { normalizeFloatDiscovery } from './floatDiscovery.js'
import { normalizeShadowDiscovery } from './shadowDiscovery.js'
import { MIX_TOTAL, normalizeMixingLab } from './mixingLab.js'
import { normalizePicnicProgress } from './picnicProgress.js'
import { normalizeCollection } from './collectionAdventure.js'
import { PRACTICE_ACTIVITIES, normalizePractice } from './foundationPractice.js'
import { normalizeStoryAdventure, STORY_BEATS } from './storyAdventure.js'
import { normalizeScienceInvestigations } from './scienceInvestigations.js'
import { getScienceLesson } from '../data/scienceInvestigationCurriculum.js'

// Choose from saved activity state, not app-level timestamps such as login.
// No new record is needed: the same choice can be made after cloud hydration.
export function resumeDiscovery(progress = {}) {
  const water = normalizeFloatDiscovery(progress.floatDiscovery)
  const shadow = normalizeShadowDiscovery(progress.shadowDiscovery)
  const mix = normalizeMixingLab(progress.mixingLab)
  const picnic = normalizePicnicProgress(progress.picnic)
  const story = normalizeStoryAdventure(progress.storyAdventure)
  const science = normalizeScienceInvestigations(progress.scienceInvestigations).draft
  const candidates = [
    ...(science ? [{ id: 'science', state: { phase: 'active' }, updatedAt: science.updatedAt, note: `Continue: ${getScienceLesson(science.lessonId).question}` }] : []),
    { id: 'story', state: { phase: story.complete ? 'complete' : 'active' }, updatedAt: story.updatedAt, note: `Pick up at scene ${story.beat + 1} of ${STORY_BEATS.length}.` },
    ...Object.entries(PRACTICE_ACTIVITIES).map(([id, config]) => {
      const state = normalizePractice(progress.foundationPractice?.[id], id)
      return { id, state, updatedAt: state.updatedAt, note: `Pick up at step ${state.round + 1} of ${config.rounds.length}.` }
    }),
    { id: 'float-discovery', state: water, updatedAt: water.updatedAt, note: `Pick up at experiment ${water.round + 1} of 4.` },
    { id: 'shadow-discovery', state: shadow, updatedAt: shadow.updatedAt, note: `Pick up at experiment ${shadow.round + 1} of 3.` },
    { id: 'mixing-lab', state: mix, updatedAt: mix.updatedAt, note: `Pick up at experiment ${mix.round + 1} of ${MIX_TOTAL}.` },
    { id: 'picnic', ...picnic, note: 'Your picnic is just where you left it.' },
    ...['basket', 'snacks', 'picnic-sharing'].map(id => ({ id, ...normalizeCollection(progress.collectionAdventures?.[id], id), note: 'Your collection is just where you left it.' })),
  ]
  const latest = candidates
    .filter(item => Number.isFinite(item.updatedAt) && item.updatedAt > 0 && item.state.phase !== 'complete')
    .sort((a, b) => b.updatedAt - a.updatedAt)[0]
  return latest ? { id: latest.id, note: latest.note } : null
}
