export const isUnscoredModule = module => module === 'games' || module === 'story' || module === 'exercise'

export function sessionAccuracy(session) {
  if (!session || isUnscoredModule(session.module)) return null
  const recorded = session.accuracy
  if (recorded !== null && recorded !== undefined && recorded !== '' && Number.isFinite(Number(recorded))) {
    return Math.max(0, Math.min(100, Number(recorded)))
  }
  if (Number(session.total) > 0 && session.correct !== null && session.correct !== undefined && Number.isFinite(Number(session.correct))) {
    return Math.round(Math.max(0, Math.min(Number(session.total), Number(session.correct))) / Number(session.total) * 100)
  }
  return null
}

export function averageSessionAccuracy(sessions = []) {
  const values = sessions.map(sessionAccuracy).filter(value => value !== null)
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null
}
