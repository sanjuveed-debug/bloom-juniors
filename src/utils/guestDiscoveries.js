import { normalizeFloatDiscovery } from './floatDiscovery.js'
import { normalizeShadowDiscovery } from './shadowDiscovery.js'
import { normalizeMixingLab } from './mixingLab.js'
import { normalizeStoryAdventure, mergeStoryAdventure, STORY_ADVENTURE_TITLE } from './storyAdventure.js'
import { COLLECTION_ADVENTURES, mergeCollections, normalizeCollection } from './collectionAdventure.js'

// The free samples at /play/... keep progress in this browser only. When a
// parent then creates an account on the same device, the child's first home
// screen offers to move those discoveries into the child's own record, so
// signing up continues what the child did instead of starting empty.
// The mental maths sample stores no learning record (only started/complete),
// so it has nothing to move and is not listed here.

export const GUEST_SAMPLES = [
  { id: 'story', key: 'bloom_guest_story_adventure_v1', field: 'storyAdventure', standalone: true, title: STORY_ADVENTURE_TITLE, normalize: normalizeStoryAdventure },
  { id: 'shadow-discovery', key: 'bloom_guest_shadow_v1', field: 'shadowDiscovery', title: 'Change a shadow', normalize: normalizeShadowDiscovery },
  { id: 'float-discovery', key: 'bloom_guest_float_v1', field: 'floatDiscovery', title: 'Will it float?', normalize: normalizeFloatDiscovery },
  { id: 'mixing-lab', key: 'bloom_guest_mix_v1', field: 'mixingLab', title: 'Mixing Lab', normalize: normalizeMixingLab },
  { id: 'snacks', key: 'bloom_guest_snacks_v1', collection: true, title: COLLECTION_ADVENTURES.snacks.title },
]

const SKIP_KEY = 'bloom_guest_import_skip_v2'

function readJson(storage, key) {
  try { return JSON.parse(storage.getItem(key) || 'null') } catch { return null }
}

function readSkips(storage) {
  const saved = readJson(storage, SKIP_KEY)
  return (Array.isArray(saved) ? saved : []).filter(entry => typeof entry?.profileId === 'string' && Array.isArray(entry.samples))
}
const snapshot = item => JSON.stringify(item.record || item.state)

// Started samples only, newest first. Each item carries the normalised state.
export function readGuestDiscoveries(storage, profileId) {
  const found = []
  for (const sample of GUEST_SAMPLES) {
    const saved = readJson(storage, sample.key)
    if (!saved) continue
    if (sample.collection) {
      const record = normalizeCollection(saved.collectionAdventures?.snacks, 'snacks')
      if (record.updatedAt > 0) found.push({ id: sample.id, title: sample.title, complete: Boolean(record.state.report), updatedAt: record.updatedAt, record })
    } else {
      const state = sample.normalize(sample.standalone ? saved : saved[sample.field])
      if (state.updatedAt > 0) found.push({ id: sample.id, title: sample.title, complete: state.phase === 'complete' || Boolean(state.report), updatedAt: state.updatedAt, state })
    }
  }
  const skipped = profileId ? readSkips(storage).find(entry => entry.profileId === profileId)?.samples || [] : []
  return found.filter(item => !skipped.some(sample => sample?.id === item.id && sample.snapshot === snapshot(item)))
    .sort((a, b) => b.updatedAt - a.updatedAt)
}

// A finished activity is never replaced by an unfinished one; otherwise the
// more recent attempt wins. The child's own record is used when it is newer.
function chooseState(child, guest) {
  const childDone = child.phase === 'complete', guestDone = guest.phase === 'complete'
  if (childDone !== guestDone) return childDone ? child : guest
  return guest.updatedAt > child.updatedAt ? guest : child
}

export function importGuestDiscoveries(progress = {}, found = [], at = Date.now()) {
  let next = { ...progress }
  let sessions = Array.isArray(progress.sessions) ? [...progress.sessions] : []
  const hasSession = activityId => sessions.some(session => session.activityId === activityId)
  const imported = []
  for (const item of found) {
    const sample = GUEST_SAMPLES.find(entry => entry.id === item.id)
    if (!sample) continue
    if (sample.id === 'story') {
      next.storyAdventure = mergeStoryAdventure(next.storyAdventure, item.state)
    } else if (sample.collection) {
      const merged = mergeCollections(next.collectionAdventures, { snacks: item.record })
      next.collectionAdventures = merged
      const report = merged.snacks.state.report
      if (report && !hasSession('snacks-first')) {
        sessions.push({ ...report, date: merged.snacks.completedAt || merged.snacks.updatedAt || at, module: COLLECTION_ADVENTURES.snacks.module || 'math', activityId: 'snacks-first', title: sample.title, stars: 0, duration: 0, fromFreeSample: true })
      }
    } else {
      const chosen = chooseState(sample.normalize(next[sample.field]), item.state)
      next[sample.field] = chosen
      const activityId = `${sample.id}-first`
      if (chosen.phase === 'complete' && !hasSession(activityId)) {
        sessions.push({ date: chosen.updatedAt || at, module: sample.id, activityId, title: sample.title, observations: chosen.observations, total: chosen.observations.length, stars: 0, duration: 0, fromFreeSample: true })
      }
    }
    imported.push(item.id)
  }
  sessions.sort((a, b) => (a.date || 0) - (b.date || 0))
  return { ...next, sessions, guestImport: { at, ids: imported } }
}

export function clearGuestDiscoveries(storage, imported) {
  const latest = imported ? readGuestDiscoveries(storage) : []
  for (const sample of GUEST_SAMPLES) {
    if (imported) {
      const original = imported.find(item => item.id === sample.id)
      const current = latest.find(item => item.id === sample.id)
      if (!original || (current && JSON.stringify(current) !== JSON.stringify(original))) continue
    }
    try { storage.removeItem(sample.key) } catch {}
  }
}

export function skipGuestImport(storage, profileId, found = readGuestDiscoveries(storage, profileId)) {
  const saved = readSkips(storage)
  const previous = saved.find(entry => entry.profileId === profileId)?.samples || []
  const samples = new Map(previous.filter(sample => GUEST_SAMPLES.some(item => item.id === sample?.id) && typeof sample.snapshot === 'string').map(sample => [sample.id, sample.snapshot]))
  for (const item of found) if (GUEST_SAMPLES.some(sample => sample.id === item.id)) samples.set(item.id, snapshot(item))
  try { storage.setItem(SKIP_KEY, JSON.stringify([...saved.filter(entry => entry.profileId !== profileId), { profileId, samples: [...samples].map(([id, snapshot]) => ({ id, snapshot })) }].slice(-20))) } catch {}
}
