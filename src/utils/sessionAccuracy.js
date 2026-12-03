import { SCIENCE_INVESTIGATION_ORDER } from '../data/scienceInvestigationCurriculum.js'

export const isUnscoredModule = (module, ageGroup) => module === 'games' || module === 'story' || module === 'exercise' || (module === 'science' && ageGroup === 'early')
export const isUnscoredSession = (session, ageGroup) => isUnscoredModule(session?.module, ageGroup) || (session?.module === 'science' && SCIENCE_INVESTIGATION_ORDER.includes(session.foundationLessonId))

export function sessionAccuracy(session, ageGroup) {
  if (!session || isUnscoredSession(session, ageGroup)) return null
  const recorded = session.accuracy
  if (recorded !== null && recorded !== undefined && recorded !== '' && Number.isFinite(Number(recorded))) {
    return Math.max(0, Math.min(100, Number(recorded)))
  }
  if (Number(session.total) > 0 && session.correct !== null && session.correct !== undefined && Number.isFinite(Number(session.correct))) {
    return Math.round(Math.max(0, Math.min(Number(session.total), Number(session.correct))) / Number(session.total) * 100)
  }
  return null
}

export function averageSessionAccuracy(sessions = [], ageGroup) {
  const values = sessions.map(session => sessionAccuracy(session, ageGroup)).filter(value => value !== null)
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null
}
