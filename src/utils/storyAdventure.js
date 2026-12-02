import { recordJourneyTelemetry } from './retentionTelemetry.js'
import { formatLocalDate } from './date.js'

export const STORY_ADVENTURE_ID = 'bumi-giant-shadow'
export const STORY_ADVENTURE_TITLE = 'Bumi and the Giant Shadow'
export const STORY_HOME_PROMPT = 'With a grown-up, shine a torch past a paper shape onto a wall. Keep the paper still. What happens to its shadow when the torch moves closer? Never shine the torch into anyone\'s eyes.'

export const STORY_BEATS = [
  { title: 'A very unusual visitor', text: 'Bumi was getting the little theatre ready for a show. Then two enormous ears appeared on the wall. “Oh!” said Bumi. “Who is that?”', position: 100, pose: 'wonder' },
  { title: 'Just a little rabbit?', text: 'Behind the giant shadow stood a tiny paper rabbit. “You are so small,” said Bumi. “How did your shadow get so BIG?” Bumi spotted the torch.', position: 0, pose: 'point' },
  { title: 'What do you think?', text: '“Let’s move the torch closer to the paper rabbit,” said Bumi. “Will its shadow get bigger or smaller?” You can make a guess. Then we will try it together.', position: 0, pose: 'think' },
  { title: 'Here comes the giant!', text: 'Slide the torch closer to the paper rabbit. The paper stays still. Watch what happens to the shadow on the wall!', position: 0, pose: 'point' },
  { title: 'Aha! A shadow trick', text: '“You grew!” giggled Bumi. But the paper rabbit had not grown at all. It blocked some torch light. With the torch closer, the same paper made a bigger shadow on the wall.', position: 100, pose: 'celebrate' },
  { title: 'Can we make it little?', text: '“Time for a tiny rabbit!” said Bumi. Move the torch farther away from the paper. Watch the shadow shrink. The paper rabbit is still exactly the same size.', position: 100, pose: 'point' },
  { title: 'One last surprise', text: '“Goodnight, giant rabbit,” whispered Bumi. Switch off the torch. What happens to the torch shadow when its light goes away?', position: 0, pose: 'think' },
  { title: 'The mystery is solved', text: 'The torch went dark. Its rabbit shadow disappeared. “No giant visitor,” smiled Bumi. “Just light, a little paper rabbit, and a very big story.” What shadow show would you make?', position: 0, off: true, pose: 'nod' },
]

const time = value => Number.isFinite(value) && value > 0 ? value : 0
export function normalizeStoryAdventure(value) {
  const source = value && typeof value === 'object' ? value : {}
  const beat = Number.isInteger(source.beat) ? Math.max(0, Math.min(7, source.beat)) : 0
  const report = source.report?.id === STORY_ADVENTURE_ID && time(source.report.at)
    ? { id: STORY_ADVENTURE_ID, at: time(source.report.at), mode: source.report.mode === 'watch' ? 'watch' : 'play', prediction: ['Bigger', 'Smaller'].includes(source.report.prediction) ? source.report.prediction : null } : null
  return {
    beat, mode: source.mode === 'watch' ? 'watch' : 'play',
    prediction: ['Bigger', 'Smaller'].includes(source.prediction) ? source.prediction : null,
    position: Number.isFinite(source.position) ? Math.max(0, Math.min(100, source.position)) : STORY_BEATS[beat].position,
    tested: Boolean(source.tested), complete: Boolean(source.complete) && beat === 7,
    updatedAt: time(source.updatedAt), report,
  }
}

export function applyStoryAdventure(progress = {}, action, now = Date.now()) {
  const state = normalizeStoryAdventure(progress.storyAdventure)
  let next
  switch (action.type) {
    case 'START': next = { ...state, mode: action.mode === 'watch' ? 'watch' : 'play' }; break
    case 'PREDICT':
      if (state.beat !== 2 || !['Bigger', 'Smaller'].includes(action.prediction)) return progress
      next = { ...state, prediction: action.prediction }; break
    case 'MOVE': {
      if (![3, 5].includes(state.beat) || !Number.isFinite(action.position)) return progress
      const position = Math.max(0, Math.min(100, action.position))
      next = { ...state, position, tested: state.tested || (state.beat === 3 ? position >= 90 : position <= 10) }; break
    }
    case 'OFF':
      if (state.beat !== 6) return progress
      next = { ...state, tested: true }; break
    case 'NEXT': {
      if (Number.isInteger(action.beat) && action.beat !== state.beat) return progress
      if (state.complete) return progress
      if (state.mode === 'play' && ((state.beat === 2 && !state.prediction) || ([3, 5, 6].includes(state.beat) && !state.tested))) return progress
      if (state.beat === 7) {
        const report = state.report || { id: STORY_ADVENTURE_ID, at: now, mode: state.mode, prediction: state.prediction }
        next = { ...state, complete: true, report }
      } else {
        const beat = state.beat + 1
        next = { ...state, beat, position: STORY_BEATS[beat].position, tested: false }
      }
      break
    }
    case 'REPLAY': next = { ...normalizeStoryAdventure(), report: state.report, mode: state.mode }; break
    default: return progress
  }
  const type = action.type === 'START' && !state.complete ? 'shadow_story_started'
    : !state.complete && next.complete ? 'shadow_story_completed' : null
  return {
    ...progress,
    storyAdventure: { ...next, updatedAt: now },
    ...(type ? { retentionTelemetry: recordJourneyTelemetry(progress.retentionTelemetry, {
      type, module: STORY_ADVENTURE_ID, action: next.mode, at: now,
      date: formatLocalDate(now), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    }) } : {}),
  }
}

export function mergeStoryAdventure(local, cloud) {
  const a = normalizeStoryAdventure(local), b = normalizeStoryAdventure(cloud)
  const reports = [a.report, b.report].filter(Boolean).sort((x, y) => x.at - y.at)
  return { ...(a.updatedAt >= b.updatedAt ? a : b), report: reports[0] || null }
}

// One small light, one opaque paper puppet and a fixed wall; soft shadow edges are not modelled.
export function storyShadowGeometry(position = 0) {
  const lightX = 270 + Math.max(0, Math.min(100, position)) * 1.4
  const scale = (780 - lightX) / (480 - lightX)
  return { lightX, scale }
}
