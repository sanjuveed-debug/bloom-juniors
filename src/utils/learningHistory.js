import { seededShuffle } from './seededRandom.js'
import { questionSignature } from './adaptiveLearning.js'

const time = value => Number.isFinite(value) && value > 0 ? value : 0
const validKey = key => typeof key === 'string' && key.length > 0 && key.length <= 240 && !['__proto__', 'constructor', 'prototype'].includes(key)
export const learningKey = (moduleId,id) => `${moduleId}:${String(id)}`.length<=240?`${moduleId}:${String(id)}`:`${moduleId}:${questionSignature(moduleId,id)}`
// Keep recent evidence bounded; old content can return as explicitly labelled practice.
export function mergeLearningHistory(...sources) {
  const entries = new Map()
  for (const source of sources) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) continue
    for (const [key, value] of Object.entries(source)) {
      if (!validKey(key) || !time(value?.seenAt)) continue
      const previous = entries.get(key)
      const answer = time(previous?.answeredAt) >= time(value.answeredAt) ? previous : value
      const tied=time(previous?.answeredAt)===time(value.answeredAt)
      entries.set(key, { seenAt: Math.max(time(previous?.seenAt), time(value.seenAt)), answeredAt: time(answer?.answeredAt), firstTry: tied ? previous?.firstTry===true&&value.firstTry===true : answer?.firstTry === true })
    }
  }
  return Object.fromEntries([...entries].sort(([a, x], [b, y]) => y.seenAt - x.seenAt || a.localeCompare(b)).slice(0, 4096))
}
export const questionKey = question => String(question?.id || question?.q || question?.prompt || question?.word || question)
export function pickFreshQuestions(pool, { history = {}, moduleId, size = pool.length, keyOf = questionKey, seed = 1 } = {}) {
  const unique = [...new Map(pool.map(item => [keyOf(item), item])).values()]
  return seededShuffle(unique, seed).sort((a, b) => {
    const x = history[learningKey(moduleId,keyOf(a))], y = history[learningKey(moduleId,keyOf(b))]
    return time(x?.seenAt) - time(y?.seenAt)
  }).slice(0, Math.max(0, size))
}
export function recordLearning(progress, moduleId, id, outcome, at = Date.now()) {
  const key = learningKey(moduleId,id)
  if (!validKey(key) || !time(at)) return progress
  const previous = progress.learningHistory?.[key]
  const entry = { ...previous, seenAt: at, ...(outcome ? { answeredAt: at, firstTry: outcome.firstTry === true } : {}) }
  return { ...progress, learningHistory: mergeLearningHistory(progress.learningHistory, { [key]: entry }) }
}
export function questionFreshness(history, moduleId, ids) {
  const seen = ids.filter(id => time(history?.[learningKey(moduleId,id)]?.seenAt)).length
  return seen === 0 ? 'New challenge' : seen === ids.length ? 'Practice what you know' : 'New ideas and a little practice'
}
