import { useEffect } from 'react'

// Place inside the activity's Suspense boundary so loading/failure is not a start.
export default function ActivityReady({ moduleId, onReady, children }) {
  useEffect(() => { onReady?.(moduleId) }, [moduleId, onReady])
  return children
}
