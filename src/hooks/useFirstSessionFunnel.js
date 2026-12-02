import { useCallback, useEffect, useRef } from 'react'
import { hasCompletedFirstMission } from '../utils/returnReminder.js'
import { recordActivationTelemetry } from '../utils/retentionTelemetry.js'
import { formatLocalDate } from '../utils/date.js'
import { trackEvent } from '../utils/analytics.js'
import { normalizeStoryAdventure } from '../utils/storyAdventure.js'

export function useFirstSessionFunnel({ profileId, ageGroup, progress, ready, update, homeVisible, classroomMode }) {
  const sent = useRef({ profileId, types: new Set() })
  if (sent.current.profileId !== profileId) sent.current = { profileId, types: new Set() }
  const record = useCallback((type, module = '') => {
    if (!ready || classroomMode || hasCompletedFirstMission(progress) || normalizeStoryAdventure(progress.storyAdventure).report || sent.current.types.has(type) ||
      progress.retentionTelemetry?.events?.some(event => event.type === type)) return
    sent.current.types.add(type)
    update(current => ({ ...current, retentionTelemetry: recordActivationTelemetry(current.retentionTelemetry, {
      type, module, date: formatLocalDate(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    }) }))
    trackEvent(type, { age_group: ageGroup, ...(module ? { module } : {}) })
  }, [ageGroup, classroomMode, progress, ready, update])
  useEffect(() => { if (homeVisible) record('activation_dashboard_view') }, [homeVisible, record])
  const activityTapped = useCallback(module => record('activation_primary_tap', module), [record])
  const activityStarted = useCallback(module => record('activation_activity_started', module), [record])
  return { activityTapped, activityStarted }
}
