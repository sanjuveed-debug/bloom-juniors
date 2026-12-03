import { useEffect, useRef } from 'react'
import { recordLearning } from '../utils/learningHistory.js'

export function useQuestionHistory(moduleId, id, update) {
  const updater = useRef(update)
  updater.current = update
  useEffect(() => {
    if (id !== null && id !== undefined) updater.current?.(p => recordLearning(p, moduleId, id))
  }, [moduleId, id])
  return outcome => { if (id !== null && id !== undefined) updater.current?.(p => recordLearning(p, moduleId, id, outcome)) }
}
