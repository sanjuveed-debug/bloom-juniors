import { isUnscoredModule } from './sessionAccuracy.js'

function count(value) {
  if (!['number', 'string'].includes(typeof value) || (typeof value === 'string' && !value.trim())) return null
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : null
}

export function getCompletionSummary(result = {}) {
  const stars = count(result.stars)
  const total = count(result.total)
  const correct = count(result.correct)
  if (isUnscoredModule(result.module) || !total || correct === null) {
    return { stars, text: 'Your activity is complete.', support: null }
  }
  const first = count(result.firstTryCorrect)
  const retries = count(result.supportedCorrect)
  if (first !== null && retries !== null) {
    const firstTry = Math.min(total, first)
    const supported = Math.min(total - firstTry, retries)
    return {
      stars,
      text: `${firstTry + supported} of ${total} choices matched`,
      support: `${firstTry} on first try${supported ? ` · ${supported} after another go` : ''}`,
    }
  }
  return { stars, text: `${Math.min(total, correct)} of ${total} choices correct`, support: null }
}
