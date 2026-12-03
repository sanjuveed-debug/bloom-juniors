import ParentLearningSnapshot from './ParentLearningSnapshot.jsx'
import MarketParentSummary from './MarketParentSummary.jsx'
import CollectionParentSummary from './CollectionParentSummary.jsx'
import AppUpdateNotice from './AppUpdateNotice.jsx'
import { averageSessionAccuracy, sessionAccuracy, isUnscoredModule, isUnscoredSession } from '../utils/sessionAccuracy.js'
import PicnicParentSummary from './PicnicParentSummary.jsx'
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { THEMES } from '../themes'
import { isDigestOptedIn, setDigestOptIn, buildDigestPayload, sendDigestEmail, markDigestSent } from '../utils/weeklyDigest.js'
import { loadPremiumStatus, startPremiumCheckout, openBillingPortal } from '../services/cloudStore.js'
import { PREMIUM_GATING_ENABLED } from '../config/premiumContent.js'
import { getModuleGrowth, growthEmoji } from '../utils/growthLevels.js'
import ParentProgressStory from './ParentProgressStory.jsx'
import { getParentInterestInsight } from '../utils/childInterest.js'
import { getCompanionBond } from '../utils/companionBond.js'
import { getDreamProjectState } from '../utils/dreamProject.js'
import { normaliseTreasureCollection } from '../utils/treasureRewards.js'
import {
  getBrowserTimezone,
  normalizeReturnReminder,
} from '../utils/returnReminder.js'
import { trackEvent } from '../utils/analytics.js'
import {
  canPromptInstall,
  isIOS,
  isStandalone,
  onInstallAvailable,
  promptInstall,
} from '../utils/installPrompt.js'
import {
  canEnablePush,
  sendTestPush,
  subscribeToPush,
  unsubscribeFromPush,
} from '../utils/webPush.js'
import FoundationProfile from './FoundationProfile.jsx'
import FoundationProgress from './FoundationProgress.jsx'
import FoundationSeasonSummary from './FoundationSeasonSummary.jsx'
import ScienceInvestigationSummary from './ScienceInvestigationSummary.jsx'
import HomeToWorldSummary from './HomeToWorldSummary.jsx'
import DailyJourneyParentSummary from './DailyJourneyParentSummary.jsx'
import RetentionFeedbackPrompt from './RetentionFeedbackPrompt.jsx'
import { getFoundingPilotState } from '../utils/foundingPilot.js'

const PREMIUM_PRICE_LABEL = 'AED 19/month'

const MAX_PIN_ATTEMPTS = 5
const PIN_LOCKOUT_MS = 5 * 60 * 1000

const MODULES_INFO = [
  { id: 'phonics', label: 'Phonics',      emoji: '🎤', color: '#FF6B9D' },
  { id: 'math',    label: 'Maths',        emoji: '🔢', color: '#F59E0B' },
  { id: 'tricky',  label: 'Tricky Words', emoji: '⭐', color: '#FFD700' },
  { id: 'story',   label: 'Story Room',   emoji: '📖', color: '#34D399' },
  { id: 'logic',   label: 'Logic',        emoji: '🧩', color: '#60A5FA' },
  { id: 'shop',    label: 'Coin Shop',    emoji: '🛍️', color: '#A78BFA' },
]

// Module lists for the "Progress" tab, per age group — each age group's
// modules live under different progress keys with different shapes.
const TODDLER_MODULES_INFO = [
  { id: 'colours',   label: 'Colours',  emoji: '🎨',  color: '#FF6B9D' },
  { id: 'shapes',    label: 'Shapes',   emoji: '🔷',  color: '#8B00FF' },
  { id: 'numbers',   label: '1 2 3',    emoji: '🔢',  color: '#00B4FF' },
  { id: 'animals',   label: 'Animals',  emoji: '🐘',  color: '#22C55E' },
  { id: 'fruits',    label: 'Fruits',   emoji: '🍎',  color: '#FF9A3C' },
  { id: 'bodyparts', label: 'My Body',  emoji: '🖐️', color: '#E879F9' },
  { id: 'alphabet',  label: 'A B C',    emoji: '🔤',  color: '#F59E0B' },
]

const KS2_MODULES_INFO = [
  { id: 'timestables',  label: 'Times Tables',  emoji: '✖️', color: '#E21C1C' },
  { id: 'fractions',    label: 'Fractions',     emoji: '½',  color: '#8B00FF' },
  { id: 'wordproblems', label: 'Word Problems', emoji: '🧩', color: '#FF6B35' },
  { id: 'reading',      label: 'Reading',       emoji: '📖', color: '#00B4FF' },
  { id: 'spelling',     label: 'Spelling',      emoji: '✏️', color: '#22C55E' },
  { id: 'grammar',      label: 'Grammar',       emoji: '🔤', color: '#FF1D8E' },
  { id: 'science',      label: 'Science Quest', emoji: '🔬', color: '#00C9A7' },
  { id: 'worldmap',     label: 'World Map',     emoji: '🌍', color: '#1B5FE2' },
]

const STICKER_TYPES = [
  { emoji: '⭐', label: 'Star' },
  { emoji: '🌟', label: 'Gold Star' },
  { emoji: '🦄', label: 'Unicorn' },
  { emoji: '🌈', label: 'Rainbow' },
  { emoji: '🏆', label: 'Trophy' },
  { emoji: '❤️', label: 'Heart' },
  { emoji: '🎉', label: 'Party' },
  { emoji: '🌸', label: 'Flower' },
]

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function fmtDuration(secs) {
  if (!secs) return '—'
  if (secs < 60) return `${secs}s`
  return `${Math.floor(secs / 60)}m ${secs % 60}s`
}

function fmtTime(ts) {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function fmtDate(ts) {
  const d = new Date(ts)
  return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
}

function AccuracyRing({ accuracy, color, size = 56 }) {
  const r = (size - 8) / 2
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - (accuracy || 0) / 100)
  const ringColor = accuracy >= 80 ? '#22C55E' : accuracy >= 60 ? '#F59E0B' : '#EF4444'
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E5E7EB" strokeWidth={6} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={ringColor} strokeWidth={6}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
      />
    </svg>
  )
}

function PremiumCard({ theme, guardianEmail }) {
  const [status, setStatus] = useState('loading') // loading | none | active | past_due | starting | error
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let cancelled = false
    loadPremiumStatus()
      .then(s => { if (!cancelled) setStatus(s === 'active' ? 'active' : s === 'past_due' ? 'past_due' : 'none') })
      .catch(() => { if (!cancelled) setStatus('none') })
    return () => { cancelled = true }
  }, [])

  const handleUpgrade = useCallback(async () => {
    setStatus('starting')
    try {
      await startPremiumCheckout(guardianEmail || '')
    } catch (e) {
      setErrorMsg(String(e.message || 'Could not start checkout'))
      setStatus('error')
    }
  }, [guardianEmail])

  if (status === 'loading') return null

  // Beta: everything is free, so hide the upsell — but existing subscribers
  // still see their active state and can manage/cancel.
  if (!PREMIUM_GATING_ENABLED && status !== 'active') return null

  if (status === 'active') {
    return (
      <div className="mx-4 mb-3 p-4 rounded-3xl flex items-center gap-3"
        style={{ background: 'rgba(34,197,94,0.12)', border: '1.5px solid rgba(34,197,94,0.35)' }}>
        <span className="text-2xl">⭐</span>
        <div className="flex-1 min-w-0">
          <p className="font-bubble text-base" style={{ color: theme.text }}>Premium active</p>
          <p className="font-round text-xs opacity-60" style={{ color: theme.text }}>
            Thank you for supporting Bloom Juniors!
          </p>
        </div>
        <button
          onClick={() => openBillingPortal().catch(() => {})}
          className="shrink-0 rounded-2xl px-3 py-2 font-round text-xs font-bold"
          style={{ background: 'rgba(34,197,94,0.15)', color: '#15803D', border: '1px solid rgba(34,197,94,0.35)' }}>
          Manage
        </button>
      </div>
    )
  }

  return (
    <div className="mx-4 mb-3 p-4 rounded-3xl"
      style={{ background: 'linear-gradient(135deg, #FDE68A30, #F59E0B20)', border: '1.5px solid #F59E0B50' }}>
      <div className="flex items-center gap-3">
        <span className="text-3xl">👑</span>
        <div className="flex-1 min-w-0">
          <p className="font-bubble text-base leading-tight" style={{ color: theme.text }}>
            Bloom Premium — {PREMIUM_PRICE_LABEL}
          </p>
          <p className="font-round text-xs opacity-65 mt-0.5" style={{ color: theme.text }}>
            Unlocks all premium modules as they launch · cancel anytime
          </p>
          {status === 'past_due' && (
            <p className="font-round text-xs mt-1" style={{ color: '#DC2626' }}>
              Payment issue — please update your card via the checkout below.
            </p>
          )}
          {status === 'error' && (
            <p className="font-round text-xs mt-1" style={{ color: '#DC2626' }}>{errorMsg}</p>
          )}
        </div>
        <motion.button whileTap={{ scale: 0.95 }}
          onClick={handleUpgrade}
          disabled={status === 'starting'}
          className="shrink-0 rounded-2xl px-4 py-2.5 font-bubble text-sm text-white shadow disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
          {status === 'starting' ? 'Opening…' : 'Go Premium'}
        </motion.button>
      </div>
    </div>
  )
}

export default function ParentZone({ avatar, progress, progressReady = true, profileId, onBack, onSetChallenge, onAddSticker, onReset, onSwitchProfiles, profileName, profileAgeGroup = 'early', parentPin, verifyParentPin, onUpdateProgress, onUpdateProfile, onLogout, guardianEmail, onUpdateGuardian, classroomMode }) {
  const theme = THEMES[avatar] || THEMES.rumi
  const [pin, setPin] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [pinError, setPinError] = useState(false)
  const [pinAttempts, setPinAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(0)
  const [tab, setTab] = useState('story')
  const [selectedChallenge, setSelectedChallenge] = useState(null)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [resetPin, setResetPin] = useState('')
  const [reportStatus, setReportStatus] = useState('idle')
  const [profileDraft, setProfileDraft] = useState({ name: profileName || '', ageGroup: profileAgeGroup || 'early' })
  const [editSaved, setEditSaved] = useState(false)
  const [digestOptIn, setDigestOptInState] = useState(() => isDigestOptedIn(profileId))
  const [returnReminder, setReturnReminder] = useState(() =>
    normalizeReturnReminder(progress.returnReminder),
  )
  const [installState, setInstallState] = useState(() => ({
    standalone: isStandalone(),
    ios: isIOS(),
    canPrompt: canPromptInstall(),
  }))
  const [installBusy, setInstallBusy] = useState(false)
  const [pushBusy, setPushBusy] = useState(false)
  const [testPushBusy, setTestPushBusy] = useState(false)
  const [pushMessage, setPushMessage] = useState('')
  const pinTimerRef = useRef(null)
  const notificationPermission = typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  const pushIsActive = returnReminder.pushEnabled && notificationPermission === 'granted'

  useEffect(() => () => clearTimeout(pinTimerRef.current), [])
  useEffect(() => {
    const refresh = () => setInstallState({
      standalone: isStandalone(),
      ios: isIOS(),
      canPrompt: canPromptInstall(),
    })
    const off = onInstallAvailable(refresh)
    window.addEventListener('appinstalled', refresh)
    return () => {
      off()
      window.removeEventListener('appinstalled', refresh)
    }
  }, [])
  const expectedPin = String(parentPin || '')
  const pinConfigured = Boolean(expectedPin || verifyParentPin)
  const isLockedOut = lockedUntil > Date.now()
  const lockoutSeconds = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000))

  const sessions = progress.sessions || []
  const struggles = progress.struggles || {}

  // Today's data
  const today = useMemo(() => {
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0)
    return sessions.filter(s => s.date >= midnight.getTime())
  }, [sessions])

  const todayStars    = today.reduce((sum, s) => sum + (s.stars || 0), 0)
  const todayMinutes  = Math.round(today.reduce((sum, s) => sum + (s.duration || 0), 0) / 60)
  const todayAccuracy = averageSessionAccuracy(today, profileAgeGroup)

  // 7-day heatmap
  const heatmap = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      d.setHours(0, 0, 0, 0)
      const nextDay = new Date(d); nextDay.setDate(nextDay.getDate() + 1)
      const daySessions = sessions.filter(s => s.date >= d.getTime() && s.date < nextDay.getTime())
      return {
        label: DAYS[d.getDay()],
        count: daySessions.length,
        stars: daySessions.reduce((sum, s) => sum + (s.stars || 0), 0),
        isToday: i === 6,
      }
    })
  }, [sessions])

  const maxCount = Math.max(1, ...heatmap.map(d => d.count))

  // Module accuracy (from sessions)
  const moduleAccuracy = useMemo(() => {
    return MODULES_INFO.map(mod => {
      const modSessions = sessions.filter(s => s.module === mod.id)
      if (!modSessions.length) return { ...mod, accuracy: null, sessionCount: 0 }
      const avg = averageSessionAccuracy(modSessions, profileAgeGroup)
      return { ...mod, accuracy: avg, sessionCount: modSessions.length }
    })
  }, [sessions, profileAgeGroup])

  // Top struggles across all modules
  const topStruggles = useMemo(() => {
    const all = []
    MODULES_INFO.forEach(mod => {
      const items = struggles[mod.id] || []
      items.forEach(s => all.push({ ...s, module: mod.id, emoji: mod.emoji, color: mod.color }))
    })
    return all.sort((a, b) => b.count - a.count).slice(0, 5)
  }, [struggles])
  const interestInsight = useMemo(() => getParentInterestInsight(progress, profileAgeGroup || 'early'), [progress, profileAgeGroup])

  const handlePin = useCallback((digit) => {
    if (!pinConfigured || isLockedOut) return
    setPinError(false)
    setPin(prev => {
      if (prev.length >= 4) return prev
      const next = `${prev}${digit}`.slice(0, 4)
      if (next.length === 4) {
        clearTimeout(pinTimerRef.current)
        pinTimerRef.current = window.setTimeout(async () => {
          const valid = verifyParentPin
            ? await verifyParentPin(next)
            : next === expectedPin
          if (valid) {
            setPinAttempts(0)
            setLockedUntil(0)
            setUnlocked(true)
            setPin('')
            return
          }
          setPinAttempts(prevAttempts => {
            const attempts = prevAttempts + 1
            if (attempts >= MAX_PIN_ATTEMPTS) setLockedUntil(Date.now() + PIN_LOCKOUT_MS)
            return attempts
          })
          setPinError(true)
          setPin('')
        }, 300)
      }
      return next
    })
  }, [expectedPin, pinConfigured, isLockedOut, verifyParentPin])

  const handleSetChallenge = useCallback(() => {
    if (!selectedChallenge) return
    onSetChallenge(selectedChallenge)
    setSelectedChallenge(null)
  }, [selectedChallenge, onSetChallenge])

  const sendProgressReport = useCallback(async () => {
    if (!guardianEmail || !progressReady || reportStatus === 'sending') return
    setReportStatus('sending')
    try {
      const ok = await sendDigestEmail(buildDigestPayload({ progress, profileName, parentEmail: guardianEmail, ageGroup: profileAgeGroup }))
      if (ok) markDigestSent(profileId)
      setReportStatus(ok ? 'done' : 'error')
    } catch (error) {
      setReportStatus(error?.code === 'email_limit' ? 'limited' : 'error')
    }
  }, [guardianEmail, progressReady, reportStatus, progress, profileName, profileId, profileAgeGroup])

  const updateReturnReminder = useCallback((patch) => {
    const next = normalizeReturnReminder({
      ...returnReminder,
      ...patch,
      timezone: getBrowserTimezone(),
      updatedAt: Date.now(),
    })
    setReturnReminder(next)
    onUpdateProgress?.({ returnReminder: next })
    trackEvent('return_reminder_change', {
      enabled: next.enabled,
      reminder_time: next.time,
      age_group: profileAgeGroup || 'early',
    })
  }, [onUpdateProgress, profileAgeGroup, returnReminder])

  const handleInstallApp = useCallback(async () => {
    if (installState.ios || installBusy) return
    setInstallBusy(true)
    trackEvent('pwa_install_prompt', { location: 'parent_zone' })
    const accepted = await promptInstall()
    setInstallState(current => ({ ...current, standalone: accepted || isStandalone(), canPrompt: canPromptInstall() }))
    setInstallBusy(false)
    trackEvent('pwa_install_result', { location: 'parent_zone', accepted })
  }, [installBusy, installState.ios])

  const handlePushToggle = useCallback(async () => {
    if (pushBusy) return
    setPushBusy(true)
    setPushMessage('')
    try {
      if (pushIsActive) {
        await unsubscribeFromPush()
        updateReturnReminder({ pushEnabled: false, pushSubscription: null })
        setPushMessage('App notifications are off.')
        trackEvent('push_notification_change', { enabled: false, age_group: profileAgeGroup || 'early' })
      } else {
        const result = await subscribeToPush()
        if (!result.ok) {
          setPushMessage(result.reason === 'install_required'
            ? 'Add Bloom Juniors to the Home Screen first.'
            : result.reason === 'denied'
              ? 'Notifications are blocked in this device settings.'
              : 'App notifications are not supported on this device.')
        } else {
          updateReturnReminder({
            pushEnabled: true,
            pushSubscription: result.subscription,
          })
          setPushMessage('App notifications are on.')
          trackEvent('push_notification_change', { enabled: true, age_group: profileAgeGroup || 'early' })
        }
      }
    } catch {
      setPushMessage('Could not update app notifications. Please try again.')
    } finally {
      setPushBusy(false)
    }
  }, [profileAgeGroup, pushBusy, pushIsActive, updateReturnReminder])

  const handleTestPush = useCallback(async () => {
    if (testPushBusy || !profileId) return
    setTestPushBusy(true)
    try {
      if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
        setPushMessage('Allow notifications when your phone asks...')
        const subscription = await subscribeToPush()
        if (!subscription.ok) {
          setPushMessage(subscription.reason === 'install_required'
            ? 'On iPhone, add Bloom Juniors to the Home Screen and open the installed app first.'
            : subscription.reason === 'denied'
              ? 'Notifications are blocked. Allow Bloom Juniors in your phone settings.'
              : 'This browser cannot enable app notifications.')
          return
        }
        updateReturnReminder({
          pushEnabled: true,
          pushSubscription: subscription.subscription,
        })
        setPushMessage('Permission allowed. Saving this phone...')
        await new Promise(resolve => setTimeout(resolve, 3000))
      }

      setPushMessage('Testing this phone, then the remote reminder service...')
      const result = await sendTestPush(profileId)
      setPushMessage(result.ok
        ? `Device test displayed and remote push accepted${result.providerStatus ? ` (${result.providerStatus})` : ''}. Check Notification Centre.`
        : result.deviceDisplayed
          ? `Device test displayed, but remote push failed: ${String(result.reason || 'unknown error')}`
          : result.reason === 'Notification subscription is not synced yet'
            ? 'Permission is on. Wait 10 seconds for settings to sync, then try again.'
            : String(result.reason || 'Could not display the device test notification.'))
      trackEvent('push_notification_test', {
        success: result.ok,
        age_group: profileAgeGroup || 'early',
      })
    } catch {
      setPushMessage('Could not complete the notification test. Please try again.')
    } finally {
      setTestPushBusy(false)
    }
  }, [profileAgeGroup, profileId, testPushBusy, updateReturnReminder])

  const getModuleScore = (id) => {
    const mod = progress[id]
    if (!mod) return { score: 0, percent: 0 }
    const score = mod.score || 0
    return { score, percent: Math.min(100, score * 2) }
  }

  // PIN screen
  if (!unlocked) {
    return (
      <div className="bloom-parent min-h-screen flex flex-col items-center justify-center gap-4 p-4 sm:p-6"
        style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} aria-label="Back to adventures"
          className="self-start shrink-0 w-11 h-11 rounded-full flex items-center justify-center shadow"
          style={{ background: theme.card, color: theme.text }}>←</motion.button>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xs">
          <div className="text-center mb-6">
            <div className="text-6xl mb-3">🔒</div>
            <h2 className="font-bubble text-3xl shimmer-text">Parent Zone</h2>
            <p className="font-round text-sm mt-1 opacity-70" style={{ color: theme.text }}>Enter your parent PIN to continue</p>
          </div>

          {!pinConfigured && (
            <p className="mb-4 rounded-2xl bg-red-500/12 px-4 py-3 text-center font-round text-sm font-bold text-red-500">
              Parent PIN is not set for this account. Please register again or contact support.
            </p>
          )}

          <div className="flex justify-center gap-3 mb-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <motion.div key={i}
                animate={pinError ? { x: [-5, 5, -5, 5, 0] } : {}}
                transition={{ duration: 0.3 }}
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{
                  background: pin.length > i ? theme.primary : theme.card,
                  border: `3px solid ${pinError ? '#EF4444' : pin.length > i ? theme.accent : theme.secondary}`
                }}>
                {pin.length > i && <div className="w-3 h-3 rounded-full bg-white" />}
              </motion.div>
            ))}
          </div>
          {pinError && !isLockedOut && (
            <p className="text-red-500 font-round text-center text-sm mb-3">
              Wrong PIN. {Math.max(0, MAX_PIN_ATTEMPTS - pinAttempts)} tries left.
            </p>
          )}
          {isLockedOut && (
            <p className="text-red-500 font-round text-center text-sm mb-3">
              Too many wrong attempts. Try again in {lockoutSeconds}s.
            </p>
          )}

          <div className="grid grid-cols-3 gap-3">
            {[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map((digit, i) => (
              <motion.button key={i}
                whileTap={{ scale: digit !== '' ? 0.88 : 1 }}
                onClick={() => {
                  if (digit === '⌫') setPin(p => p.slice(0, -1))
                  else if (digit !== '') handlePin(String(digit))
                }}
                disabled={digit === '' || !pinConfigured || isLockedOut}
                className="h-14 rounded-2xl font-bubble text-2xl shadow-md disabled:opacity-0"
                style={{ background: digit === '⌫' ? '#EF4444' : theme.card, color: theme.text }}>
                {digit}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    )
  }

  const TABS = [
        { id: 'story',     label: 'Weekly Story' },
        { id: 'foundation', label: 'Foundation' },
        { id: 'analytics', label: 'Stats' },
        { id: 'map',       label: 'Progress' },
        { id: 'quiz',      label: 'Challenge' },
        { id: 'stickers',  label: 'Stickers' },
  ]

  return (
    <div className="bloom-parent min-h-screen pb-8" style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-safe pb-3">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} aria-label="Back to adventures"
          className="w-10 h-10 rounded-full flex items-center justify-center shadow"
          style={{ background: theme.card, color: theme.text }}>←</motion.button>
        <h1 className="font-bubble text-2xl shimmer-text">Parent Zone 🔓</h1>
        <div className="text-2xl">👨‍👩‍👧</div>
      </div>

      {!classroomMode && <ParentLearningSnapshot progress={progress} ageGroup={profileAgeGroup || 'early'} profileName={profileName} onBack={onBack} />}
      {!classroomMode && getFoundingPilotState() && <div className="mx-4 mb-5 rounded-2xl border border-green-200 bg-white p-4 text-green-950"><p className="font-round text-sm font-bold">Watching a first pilot visit?</p><p className="mt-1 font-round text-sm">Tell us where your child paused or needed your help.</p><a href="/pilot#observation" className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-green-800 px-4 font-round text-sm font-bold text-white">Record an observation</a></div>}
      {/* Summary banner */}
      <div className="mx-4 p-4 rounded-3xl shadow-lg mb-3"
        style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
        <p className="font-bubble text-white text-lg">{profileName || 'Learner'}'s Report</p>
        <div className="flex gap-4 mt-2">
          <div className="text-center">
            <p className="font-bubble text-3xl text-white">{progress.totalStars || 0}</p>
            <p className="font-round text-white/80 text-xs">Total Stars</p>
          </div>
          <div className="text-center">
            <p className="font-bubble text-3xl text-white">{sessions.length}</p>
            <p className="font-round text-white/80 text-xs">Sessions</p>
          </div>
          <div className="text-center">
            <p className="font-bubble text-3xl text-white">{progress.stickers?.length || 0}</p>
            <p className="font-round text-white/80 text-xs">Stickers</p>
          </div>
          <div className="text-center">
            <p className="font-bubble text-3xl text-white">{progress.shop?.coins || 0}</p>
            <p className="font-round text-white/80 text-xs">Coins</p>
          </div>
        </div>
      </div>

      {/* Premium upgrade (parents only — schools have their own licence) */}
      {!classroomMode && (
        <section
          className="mx-4 mb-3 flex items-center gap-3 rounded-2xl border bg-white/90 p-3 shadow"
          style={{ borderColor: `${theme.primary}30` }}
          data-testid="parent-reminder-shortcut"
        >
          <div
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl"
            style={{ background: `${theme.primary}16` }}
            aria-hidden="true"
          >
            🔔
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bubble text-base leading-tight" style={{ color: theme.text }}>
              {pushIsActive ? 'Tomorrow reminder is ready' : 'Bring them back tomorrow'}
            </p>
            <p className="mt-0.5 font-round text-xs font-bold opacity-65" style={{ color: theme.text }}>
              {pushIsActive
                ? `App notification at ${returnReminder.time} when ${profileName || 'your child'} has not visited.`
                : installState.ios && !installState.standalone
                  ? 'Add Bloom Juniors to your Home Screen first, then enable reminders.'
                  : 'Enable one gentle app notification on days they have not visited.'}
            </p>
          </div>
          {pushIsActive ? (
            <button
              type="button"
              onClick={() => setTab('analytics')}
              className="min-h-10 shrink-0 rounded-xl border px-3 font-round text-xs font-black"
              style={{ borderColor: `${theme.primary}45`, color: theme.primary }}
            >
              Manage
            </button>
          ) : installState.ios && !installState.standalone ? (
            <span
              className="shrink-0 rounded-lg px-2 py-1 font-round text-[10px] font-black"
              style={{ background: `${theme.primary}12`, color: theme.primary }}
            >
              Home Screen
            </span>
          ) : (
            <button
              type="button"
              disabled={pushBusy || !canEnablePush()}
              onClick={handlePushToggle}
              className="min-h-10 shrink-0 rounded-xl px-3 font-round text-xs font-black text-white disabled:opacity-45"
              style={{ background: theme.primary }}
            >
              {pushBusy ? 'Enabling...' : 'Enable'}
            </button>
          )}
        </section>
      )}

      <section className="mx-4 mb-3 rounded-3xl border-2 border-white/60 bg-white/80 p-4 shadow-lg" data-testid="parent-interest-insight">
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 text-2xl text-white shadow">💛</div>
          <div className="min-w-0 flex-1">
            <p className="font-round text-[10px] font-black uppercase tracking-[.18em]" style={{ color: theme.primary }}>What keeps {profileName || 'your child'} engaged</p>
            <h2 className="font-bubble text-xl" style={{ color: theme.text }}>{interestInsight.ready ? `${interestInsight.favourite.label} is the current favourite` : 'The Interest Engine is observing real play'}</h2>
            <p className="mt-1 font-round text-xs font-bold opacity-70" style={{ color: theme.text }}>{interestInsight.ready ? `${interestInsight.sessionsObserved} choices observed. Surprise Me currently introduces ${interestInsight.exploring.label}.` : 'After a few game choices, this card will show what is replayed, completed, and left early.'}</p>
          </div>
        </div>
        {interestInsight.ready && <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="rounded-2xl bg-emerald-50 p-3"><p className="font-round text-[9px] font-black uppercase text-emerald-700">LOVES RETURNING TO</p><p className="mt-1 font-bubble text-sm text-emerald-950">{interestInsight.favourite.emoji} {interestInsight.favourite.label}</p></div>
          <div className="rounded-2xl bg-violet-50 p-3"><p className="font-round text-[9px] font-black uppercase text-violet-700">DISCOVERING NEXT</p><p className="mt-1 font-bubble text-sm text-violet-950">🎲 {interestInsight.exploring.label}</p></div>
          <div className="rounded-2xl bg-amber-50 p-3"><p className="font-round text-[9px] font-black uppercase text-amber-700">MAY NEED A REDESIGN</p><p className="mt-1 font-bubble text-sm text-amber-950">{interestInsight.friction ? `${interestInsight.friction.emoji} ${interestInsight.friction.label}` : 'No repeated quick exits yet'}</p></div>
        </div>}
      </section>

      {!classroomMode && <PremiumCard theme={theme} guardianEmail={guardianEmail} />}

      {/* Tabs */}
      <div className="flex gap-1.5 px-4 mb-4 overflow-x-auto pb-1">
        {TABS.map(t => (
          <motion.button key={t.id} whileTap={{ scale: 0.9 }}
            onClick={() => setTab(t.id)}
            className="flex-shrink-0 px-3 py-2 rounded-2xl font-bubble text-xs"
            style={{
              background: tab === t.id ? theme.primary : theme.card,
              color: tab === t.id ? 'white' : theme.text
            }}>
            {t.label}
          </motion.button>
        ))}
      </div>

      <AppUpdateNotice />
      {/* Tab content */}
      <AnimatePresence mode="wait">

        {/* ── WEEKLY PARENT STORY ── */}
        {tab === 'story' && (
          <motion.div key="story" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            <RetentionFeedbackPrompt
              progress={progress}
              onUpdateProgress={onUpdateProgress}
            />
            <PicnicParentSummary progress={progress} /><CollectionParentSummary progress={progress} /><MarketParentSummary progress={progress} />
            <details className="mx-4 mb-5 rounded-2xl border border-green-200 bg-white p-4 text-green-950">
              <summary className="cursor-pointer font-bold min-h-11">More weekly insights</summary>
              <p className="text-sm my-3">These broader suggestions use older activity and weekly records. Your saved picnic adventure is summarised above.</p>
            <DailyJourneyParentSummary
              progress={progress}
              profileName={profileName || 'Your child'}
              ageGroup={profileAgeGroup || 'early'}
            />
            <ParentProgressStory
              progress={progress}
              profileName={profileName || 'Your child'}
              ageGroup={profileAgeGroup || 'early'}
              theme={theme}
              onUpdateProgress={onUpdateProgress}
            />
            </details>
          </motion.div>
        )}

        {tab === 'foundation' && (
          <motion.div key="foundation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            <FoundationSeasonSummary
              progress={progress}
              profileName={profileName || 'Your child'}
              onUpdateProgress={onUpdateProgress}
            />
            <ScienceInvestigationSummary
              progress={progress}
              profileName={profileName || 'Your child'}
            />
            <HomeToWorldSummary
              progress={progress}
              profileName={profileName || 'Your child'}
              ageGroup={profileAgeGroup || 'early'}
            />
            <FoundationProgress
              progress={progress}
              profileName={profileName || 'Your child'}
            />
            <FoundationProfile
              progress={progress}
              profileName={profileName || 'your child'}
              theme={theme}
              onUpdateProgress={onUpdateProgress}
            />
          </motion.div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {tab === 'analytics' && (
          <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className="px-4 flex flex-col gap-4">

            {/* Today's Story — human-readable narrative */}
            {today.length > 0 && (() => {
              const playedIds = [...new Set(today.map(s => s.module))]
              const modLines = playedIds.map(id => {
                const info = MODULES_INFO.find(m => m.id === id)
                const sess = today.filter(s => s.module === id)
                const avg = averageSessionAccuracy(sess, profileAgeGroup)
                const count = sess.length
                return info
                  ? `${info.emoji} ${info.label}${count > 1 ? ` ×${count}` : ''}${avg !== null ? ` (${avg}%)` : ''}`
                  : id
              })
              const topStruggle = topStruggles[0]
              const struggleLine = topStruggle
                ? ` Still working on "${topStruggle.item}" in ${MODULES_INFO.find(m => m.id === topStruggle.module)?.label || topStruggle.module}.`
                : ''
              const starsLine = todayStars > 0 ? `, earning ${todayStars} star${todayStars !== 1 ? 's' : ''}` : ''
              const timeLine = todayMinutes > 0 ? ` in ${todayMinutes} min` : ''
              return (
                <div className="rounded-3xl p-4 shadow" style={{ background: theme.card }}>
                  <p className="font-bubble text-base mb-1" style={{ color: theme.text }}>Today's Story 📖</p>
                  <p className="font-round text-sm leading-6" style={{ color: theme.text, opacity: 0.85 }}>
                    {profileName || 'Your child'} played {modLines.join(' and ')}{starsLine}{timeLine}.{struggleLine}
                  </p>
                </div>
              )
            })()}

            {/* Today's snapshot */}
            <div>
              <p className="font-bubble text-lg mb-2" style={{ color: theme.text }}>Today's Snapshot ☀️</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Sessions',  value: today.length,     emoji: '🎮', color: '#8B5CF6' },
                  { label: 'Stars',     value: todayStars,       emoji: '⭐', color: '#F59E0B' },
                  { label: 'Minutes',   value: todayMinutes || 0, emoji: '⏱', color: '#06B6D4' },
                  { label: 'Accuracy',  value: todayAccuracy === null ? '—' : `${todayAccuracy}%`, emoji: '🎯', color: '#22C55E' },
                ].map((card, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="rounded-2xl p-3 shadow text-center"
                    style={{ background: card.color + '18', border: `2px solid ${card.color}40` }}>
                    <div className="text-2xl mb-1">{card.emoji}</div>
                    <p className="font-bubble text-2xl" style={{ color: card.color }}>{card.value}</p>
                    <p className="font-round text-xs opacity-70" style={{ color: theme.text }}>{card.label}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Living World summary — same story the child sees in Companion Bond / Dream Build / Treasure Room, surfaced here too */}
            {(() => {
              const bond = getCompanionBond(progress)
              const dream = getDreamProjectState(progress, profileAgeGroup || 'early')
              const treasureCount = normaliseTreasureCollection(progress.treasureCollection).items.length
              return (
                <div className="rounded-3xl p-4 shadow" style={{ background: theme.card }}>
                  <p className="font-bubble text-lg mb-2" style={{ color: theme.text }}>Living World 🌱</p>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-2xl p-3" style={{ background: `${theme.primary}12`, border: `1px solid ${theme.primary}30` }}>
                      <p className="font-bubble text-sm truncate" style={{ color: theme.text }}>{bond.companion.name}</p>
                      <p className="font-round text-[10px] font-black uppercase opacity-65" style={{ color: theme.text }}>Lv{bond.stage.level} · {bond.stage.name}</p>
                    </div>
                    <div className="rounded-2xl p-3" style={{ background: `${theme.primary}12`, border: `1px solid ${theme.primary}30` }}>
                      <p className="font-bubble text-sm" style={{ color: theme.text }}>{dream.state.stage}/{dream.project.stages.length}</p>
                      <p className="font-round text-[10px] font-black uppercase opacity-65" style={{ color: theme.text }}>Dream Build</p>
                    </div>
                    <div className="rounded-2xl p-3" style={{ background: `${theme.primary}12`, border: `1px solid ${theme.primary}30` }}>
                      <p className="font-bubble text-sm" style={{ color: theme.text }}>{treasureCount}</p>
                      <p className="font-round text-[10px] font-black uppercase opacity-65" style={{ color: theme.text }}>Treasures</p>
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* Adaptive mastery journey */}
            {progress.livingAdventure && (
              <div className="rounded-3xl p-4 shadow" style={{ background: theme.card }}>
                <div className="flex items-center justify-between gap-3"><div><p className="font-bubble text-lg" style={{color:theme.text}}>Living Adventure 🥚</p><p className="font-round text-xs opacity-65" style={{color:theme.text}}>The Secret of the Moon Egg</p></div><span className="rounded-full px-3 py-1 font-bubble text-sm text-white" style={{background:theme.primary}}>{Math.min(progress.livingAdventure.completed?.length||0,5)}/5 chapters</span></div>
                <div className="mt-3 flex gap-2">{[0,1,2,3,4].map(i=><div key={i} className="h-2 flex-1 rounded-full" style={{background:i<(progress.livingAdventure.completed?.length||0)?theme.primary:`${theme.primary}20`}}/>)}</div>
                <p className="mt-3 font-round text-xs" style={{color:theme.text,opacity:.75}}>Chosen route: {progress.livingAdventure.choice==='river'?'Waterfall trail':progress.livingAdventure.choice==='forest'?'Forest trail':'Not chosen yet'} · Last chapter: {progress.livingAdventure.lastCompletedDate||'Not started'}</p>
              </div>
            )}

            {Object.keys(progress.learningJourney?.skills || {}).some(id => !isUnscoredModule(id, profileAgeGroup)) && (
              <div className="rounded-3xl p-4 shadow" style={{ background: theme.card }}>
                <p className="font-bubble text-lg" style={{ color: theme.text }}>Learning Journey 🧭</p>
                <p className="font-round text-xs opacity-65 mb-3" style={{ color: theme.text }}>Difficulty adapts from independent accuracy, repeated success and recent struggles.</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {Object.entries(progress.learningJourney.skills).filter(([id]) => !isUnscoredModule(id, profileAgeGroup)).sort((a,b)=>(b[1].lastPlayedAt||0)-(a[1].lastPlayedAt||0)).slice(0,10).map(([id,skill])=>{
                    const info=MODULES_INFO.find(m=>m.id===id)
                    const status=skill.mastery>=85?'Mastered':skill.mastery>=65?'Secure':skill.mastery>=40?'Developing':'Building'
                    return <div key={id} className="rounded-2xl p-3" style={{background:`${theme.primary}10`,border:`1px solid ${theme.primary}25`}}>
                      <div className="flex items-center justify-between gap-2"><p className="font-bubble text-sm" style={{color:theme.text}}>{info?.emoji||'🎯'} {info?.label||id}</p><span className="font-round text-[10px] font-black" style={{color:theme.primary}}>LEVEL {skill.difficulty||1}</span></div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full" style={{width:`${skill.mastery||0}%`,background:theme.primary}}/></div>
                      <div className="mt-1 flex justify-between font-round text-[10px] opacity-65" style={{color:theme.text}}><span>{status} · {skill.mastery||0}%</span><span>{skill.lastAccuracy||0}% last session</span></div>
                    </div>
                  })}
                </div>
              </div>
            )}

            {/* 7-day heatmap */}
            <div className="rounded-3xl p-4 shadow" style={{ background: theme.card }}>
              <p className="font-bubble text-base mb-3" style={{ color: theme.text }}>Last 7 Days 📅</p>
              <div className="flex gap-1 justify-between">
                {heatmap.map((day, i) => {
                  const intensity = day.count / maxCount
                  const dotSize = 10 + Math.round(intensity * 24)
                  return (
                    <div key={i} className="flex flex-col items-center gap-1 flex-1">
                      <div className="rounded-full flex items-center justify-center"
                        style={{
                          width: dotSize, height: dotSize,
                          background: day.count > 0 ? theme.primary : '#E5E7EB',
                          opacity: day.count > 0 ? 0.4 + intensity * 0.6 : 1,
                          border: day.isToday ? `2px solid ${theme.accent}` : 'none',
                        }} />
                      <p className="font-round text-center leading-none"
                        style={{ fontSize: 9, color: day.isToday ? theme.primary : theme.text, opacity: day.isToday ? 1 : 0.6 }}>
                        {day.label}
                      </p>
                      {day.count > 0 && (
                        <p className="font-round text-center leading-none"
                          style={{ fontSize: 8, color: theme.primary }}>
                          {day.count}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Mood calendar */}
            {(progress.moodLog || []).length > 0 && (
              <div className="rounded-3xl p-4 shadow" style={{ background: theme.card }}>
                <p className="font-bubble text-base mb-3" style={{ color: theme.text }}>Mood Check-ins 💛</p>
                <div className="flex gap-1 justify-between flex-wrap">
                  {(progress.moodLog || []).slice(-14).map((entry, i) => (
                    <div key={i} className="flex flex-col items-center gap-1" style={{ minWidth: 32 }}>
                      <span className="text-2xl">{entry.emoji}</span>
                      <p className="font-round" style={{ fontSize: 9, color: theme.text, opacity: 0.7 }}>
                        {entry.date.split('-').slice(1).join('/')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Module accuracy rings */}
            <div className="rounded-3xl p-4 shadow" style={{ background: theme.card }}>
              <p className="font-bubble text-base mb-3" style={{ color: theme.text }}>Module Accuracy 🎯</p>
              <div className="grid grid-cols-3 gap-3">
                {moduleAccuracy.map(mod => (
                  <div key={mod.id} className="flex flex-col items-center gap-1">
                    <div className="relative">
                      <AccuracyRing accuracy={mod.accuracy ?? 0} color={mod.color} size={56} />
                      <div className="absolute inset-0 flex items-center justify-center" style={{ transform: 'rotate(0deg)' }}>
                        <span className="font-bubble text-xs" style={{ color: mod.color }}>
                          {mod.accuracy !== null ? `${mod.accuracy}%` : '—'}
                        </span>
                      </div>
                    </div>
                    <span className="text-lg">{mod.emoji}</span>
                    <p className="font-round text-center leading-none"
                      style={{ fontSize: 9, color: theme.text, opacity: 0.7 }}>
                      {mod.label}
                    </p>
                    {mod.sessionCount > 0 && (
                      <p className="font-round text-center leading-none"
                        style={{ fontSize: 8, color: theme.text, opacity: 0.5 }}>
                        {mod.sessionCount} sessions
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Session log */}
            <div className="rounded-3xl p-4 shadow" style={{ background: theme.card }}>
              <p className="font-bubble text-base mb-3" style={{ color: theme.text }}>Recent Sessions 📋</p>
              {sessions.length === 0 ? (
                <p className="font-round text-sm text-center opacity-50" style={{ color: theme.text }}>
                  No sessions yet. Start playing!
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {[...sessions].reverse().slice(0, 10).map((s, i) => {
                    const mod = MODULES_INFO.find(m => m.id === s.module) || {}
                    const accuracy = sessionAccuracy(s, profileAgeGroup)
                    const accColor = accuracy >= 80 ? '#22C55E' : accuracy >= 60 ? '#F59E0B' : '#EF4444'
                    return (
                      <div key={i} className="flex items-center gap-2 p-2 rounded-2xl"
                        style={{ background: (mod.color || '#999') + '12' }}>
                        <span className="text-xl">{mod.emoji || '🎮'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-round text-xs font-bold truncate" style={{ color: theme.text }}>
                            {mod.label || s.module}
                          </p>
                          <p className="font-round opacity-60 leading-none" style={{ fontSize: 10, color: theme.text }}>
                            {fmtDate(s.date)} · {fmtTime(s.date)} · {fmtDuration(s.duration)}
                          </p>
                          {['math', 'shapes', 'phonics', 'tricky', 'colours', 'numbers', 'animals', 'fruits', 'bodyparts', 'alphabet'].includes(s.module) && Number(s.supportedCorrect) > 0 && (
                            <p className="font-round mt-1 leading-none" style={{ fontSize: 10, color: theme.text }}>
                              {Number(s.firstTryCorrect) || 0} {s.module === 'math' || (s.module === 'shapes' && profileAgeGroup !== 'toddler') ? 'independently' : 'on first try'} | {Number(s.supportedCorrect)} after support
                            </p>
                          )}
                          {s.module === 'tricky' && <p className="font-round mt-1 text-xs" style={{ color: theme.text }}>Guided word and picture matching</p>}
                          {s.module === 'games' && <p className="font-round mt-1 text-xs" style={{ color: theme.text }}>
                            {s.gamePoints ?? s.correct ?? 0} game points{s.gameMaxPoints || s.total ? ` / ${s.gameMaxPoints ?? s.total}` : ''} · play, not answer accuracy
                          </p>}
                          {s.module === 'science' && isUnscoredSession(s, profileAgeGroup) && <p className="font-round mt-1 text-xs" style={{ color: theme.text }}>Guided investigation · no answer accuracy measured</p>}
                          {s.module === 'story' && <p className="font-round mt-1 text-xs" style={{ color: theme.text }}>Story activity · no reading accuracy measured{s.pagesViewed ? ` · ${s.pagesViewed} pages viewed` : ''}</p>}
                          {s.module === 'exercise' && <p className="font-round mt-1 text-xs" style={{ color: theme.text }}>Movement activity · no answer accuracy measured{s.exerciseSequencesPlayed ? ` · ${s.exerciseSequencesPlayed} exercise sequences played` : ''}</p>}
                        </div>
                        <div className="flex flex-col items-end gap-0.5">
                          <span className="font-bubble text-sm" style={{ color: '#F59E0B' }}>⭐{s.stars || 0}</span>
                          {accuracy !== null && (
                            <span className="font-round rounded-lg px-1.5 py-0.5 text-white"
                              style={{ fontSize: 9, background: accColor }}>
                              {accuracy}%
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Struggle panel */}
            {topStruggles.length > 0 && (
              <div className="rounded-3xl p-4 shadow" style={{ background: theme.card }}>
                <p className="font-bubble text-base mb-1" style={{ color: theme.text }}>Needs More Practice 💪</p>
                <p className="font-round text-xs opacity-60 mb-3" style={{ color: theme.text }}>
                  Items {profileName || 'they'} got wrong most often
                </p>
                <div className="flex flex-col gap-2">
                  {topStruggles.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-2xl"
                      style={{ background: s.color + '15', border: `1.5px solid ${s.color}40` }}>
                      <span className="text-xl">{s.emoji}</span>
                      <div className="flex-1">
                        <p className="font-bubble text-sm" style={{ color: theme.text }}>{s.item}</p>
                        <p className="font-round opacity-60 leading-none" style={{ fontSize: 10, color: theme.text }}>
                          wrong {s.count}× · {MODULES_INFO.find(m => m.id === s.module)?.label}
                        </p>
                      </div>
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bubble text-xs"
                        style={{ background: s.color }}>
                        {s.count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Install and app notifications */}
            <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
              <div className="flex items-start gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-2xl"
                  style={{ background: `${theme.primary}18` }}>
                  {installState.standalone ? '✓' : '↗'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bubble text-lg" style={{ color: theme.text }}>
                    {installState.standalone ? 'Bloom Juniors is installed' : 'Add Bloom Juniors to Home Screen'}
                  </p>
                  <p className="mt-1 font-round text-sm opacity-70" style={{ color: theme.text }}>
                    {installState.standalone
                      ? `Open it like an app and let us remind you when ${profileName || 'your child'} has a chapter ready.`
                      : installState.ios
                        ? 'Tap Share in the browser, choose Add to Home Screen, then open Bloom Juniors from its new icon.'
                        : 'Install the app for one-tap access and learning notifications.'}
                  </p>
                </div>
              </div>

              {!installState.standalone && !installState.ios && (
                installState.canPrompt ? (
                  <button
                    type="button"
                    disabled={installBusy}
                    onClick={handleInstallApp}
                    className="mt-4 min-h-11 w-full rounded-xl px-4 font-bubble text-white disabled:opacity-45"
                    style={{ background: theme.primary }}
                  >
                    {installBusy ? 'Opening install...' : 'Install Bloom Juniors'}
                  </button>
                ) : (
                  <p className="mt-4 rounded-xl px-3 py-2.5 font-round text-xs font-bold"
                    style={{ background: `${theme.primary}12`, color: theme.text }}>
                    Open your browser menu and choose Install app or Add to Home Screen.
                  </p>
                )
              )}

              {(installState.standalone || !installState.ios) && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl px-3 py-3"
                  style={{ background: theme.bg, border: `1.5px solid ${theme.primary}30` }}>
                  <div className="min-w-0 flex-1">
                    <p className="font-round text-sm font-bold" style={{ color: theme.text }}>App notifications</p>
                    <p className="font-round text-xs opacity-55" style={{ color: theme.text }}>
                      Uses the same reminder time below
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={pushIsActive}
                    aria-label="App learning notifications"
                    disabled={pushBusy || !canEnablePush()}
                    onClick={handlePushToggle}
                    className="relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-40"
                    style={{ background: pushIsActive ? '#16a34a' : '#d1d5db' }}
                  >
                    <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform"
                      style={{ transform: pushIsActive ? 'translateX(20px)' : 'translateX(0)' }} />
                  </button>
                </div>
              )}
              {pushMessage && (
                <p className="mt-2 font-round text-xs font-bold" style={{ color: theme.text }}>{pushMessage}</p>
              )}
              {pushIsActive && (
                <button
                  type="button"
                  disabled={testPushBusy}
                  onClick={handleTestPush}
                  className="mt-3 min-h-10 w-full rounded-xl border px-4 font-round text-xs font-black disabled:opacity-45"
                  style={{ borderColor: `${theme.primary}45`, color: theme.primary }}
                >
                  {testPushBusy ? 'Sending test...' : 'Send test notification now'}
                </button>
              )}
            </div>

            {/* Daily return reminder */}
            <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-bubble text-lg" style={{ color: theme.text }}>Daily adventure reminder</p>
                  <p className="mt-1 font-round text-sm opacity-70" style={{ color: theme.text }}>
                    Email me when {profileName || 'my child'} has not visited that day.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={returnReminder.enabled}
                  aria-label="Daily adventure email reminder"
                  disabled={!guardianEmail}
                  onClick={() => updateReturnReminder({ enabled: !returnReminder.enabled })}
                  className="relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ background: returnReminder.enabled ? '#16a34a' : '#d1d5db' }}
                >
                  <span
                    className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform"
                    style={{ transform: returnReminder.enabled ? 'translateX(20px)' : 'translateX(0)' }}
                  />
                </button>
              </div>

              {guardianEmail ? (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5"
                  style={{ background: theme.bg, border: `1.5px solid ${theme.primary}30` }}>
                  <div className="min-w-0">
                    <p className="truncate font-round text-xs font-bold" style={{ color: theme.text }}>{guardianEmail}</p>
                    <p className="font-round text-xs opacity-55" style={{ color: theme.text }}>
                      Only sent if there has been no visit that day
                    </p>
                  </div>
                  <label className="shrink-0">
                    <span className="sr-only">Reminder time</span>
                    <input
                      type="time"
                      value={returnReminder.time}
                      disabled={!returnReminder.enabled}
                      onChange={event => updateReturnReminder({ time: event.target.value })}
                      className="min-h-10 rounded-xl border px-2 font-round text-sm font-bold disabled:opacity-45"
                      style={{ background: theme.card, borderColor: `${theme.primary}40`, color: theme.text }}
                    />
                  </label>
                </div>
              ) : (
                <p className="mt-3 rounded-2xl bg-amber-50 px-3 py-2 font-round text-xs font-bold text-amber-800">
                  Add a guardian email to enable reminders.
                </p>
              )}

              {returnReminder.enabled && (
                <p className="mt-3 font-round text-xs font-bold text-green-700">
                  Reminder on at {returnReminder.time}. Turn it off here at any time.
                </p>
              )}
            </div>

            {/* ── EMAIL PROGRESS REPORT ── */}
            <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
              <div className="flex items-center justify-between mb-1">
                <p className="font-bubble text-lg" style={{ color: theme.text }}>📧 Email Progress Report</p>
                <div className="flex items-center gap-2">
                  <span className="font-round text-xs opacity-60" style={{ color: theme.text }}>Weekly report</span>
                  <button
                    type="button"
                    role="switch"
                    aria-label="Weekly email report"
                    aria-checked={digestOptIn}
                    disabled={!guardianEmail || !profileId}
                    onClick={() => {
                      const next = !digestOptIn
                      setDigestOptIn(profileId, next)
                      setDigestOptInState(next)
                    }}
                    className="relative w-11 h-6 rounded-full transition-colors"
                    style={{ background: digestOptIn ? '#8B00FF' : '#d1d5db' }}
                  >
                    <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"
                      style={{ transform: digestOptIn ? 'translateX(20px)' : 'translateX(0)' }} />
                  </button>
                </div>
              </div>
              <p className="font-round text-sm opacity-70 mb-3" style={{ color: theme.text }}>
                {digestOptIn
                  ? `Enabled for ${guardianEmail || 'your account email'}; it sends after an app visit when seven days have passed.`
                  : `Send a weekly summary of ${profileName || "your child"}'s learning to your verified account email.`}
              </p>
              {reportStatus === 'done' ? (
                <div className="rounded-2xl p-3 text-center" style={{ background: '#22c55e18', border: '1.5px solid #22c55e44' }}>
                  <p className="font-bubble text-base" style={{ color: '#16a34a' }}>✅ Report sent!</p>
                  <p className="font-round text-xs mt-1 opacity-70" style={{ color: theme.text }}>Check your inbox.</p>
                  <button onClick={() => setReportStatus('idle')} className="font-round text-xs mt-2 underline opacity-50" style={{ color: theme.text }}>Send another</button>
                </div>
              ) : (
                <>
                  {guardianEmail ? (
                    <div className="flex items-center justify-between rounded-2xl px-4 py-2.5 mb-2"
                      style={{ background: theme.bg, border: `1.5px solid ${theme.primary}40` }}>
                      <span className="font-round text-sm" style={{ color: theme.text }}>{guardianEmail}</span>
                    </div>
                  ) : (
                    <p className="font-round text-sm mb-2" style={{ color: theme.text }}>Sign in with a verified parent email to send reports.</p>
                  )}
                  <motion.button whileTap={{ scale: 0.95 }}
                    onClick={sendProgressReport}
                    disabled={!guardianEmail || !progressReady || reportStatus === 'sending'}
                    className="w-full py-3 rounded-2xl font-bubble text-white disabled:opacity-50"
                    style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
                    {reportStatus === 'sending' ? 'Sending…' : 'Send Progress Report 📧'}
                  </motion.button>
                  {!progressReady && <p role="status" className="font-round text-xs mt-2" style={{ color: theme.text }}>Checking saved progress before preparing your report…</p>}
                  {reportStatus === 'error' && (
                    <p role="alert" className="font-round text-xs text-red-400 mt-2 text-center">Report not sent. Check your connection and verified account email, then try again.</p>
                  )}
                  {reportStatus === 'limited' && <p role="alert" className="font-round text-xs mt-2" style={{ color: theme.text }}>Report email limit reached. Try again tomorrow, or view your saved progress here.</p>}
                </>
              )}
            </div>
          </motion.div>
        )}

        {/* ── PROGRESS TAB ── */}
        {tab === 'map' && (
          <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className="px-4 flex flex-col gap-3">
            {(profileAgeGroup === 'toddler' ? TODDLER_MODULES_INFO
              : profileAgeGroup === 'junior' ? KS2_MODULES_INFO
              : MODULES_INFO).map(mod => {
              const growth = getModuleGrowth(mod.id, progress)
              let statsLine, percent
              if (profileAgeGroup === 'toddler' || profileAgeGroup === 'junior') {
                const modProgress = progress[mod.id] || {}
                const stars = modProgress.stars || 0
                const played = modProgress.played || 0
                const acc = isUnscoredModule(mod.id, profileAgeGroup) ? null : modProgress.lastAccuracy
                statsLine = `${stars} ${stars === 1 ? 'star' : 'stars'} · ${played} ${played === 1 ? 'play' : 'plays'}${acc != null ? ` · last ${acc}%` : ''}`
                percent = growth ? Math.round((growth.level / growth.maxLevel) * 100) : Math.min(100, stars * 20)
              } else {
                const score = getModuleScore(mod.id)
                const modSessions = sessions.filter(s => s.module === mod.id)
                const avgAcc = averageSessionAccuracy(modSessions, profileAgeGroup)
                statsLine = `${score.score} stars · ${modSessions.length} sessions${avgAcc !== null ? ` · ${avgAcc}% avg` : ''}`
                percent = score.percent
              }
              return (
                <div key={mod.id} className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl"
                      style={{ background: mod.color + '30' }}>
                      {mod.emoji}
                    </div>
                    <div className="flex-1">
                      <p className="font-bubble text-sm" style={{ color: theme.text }}>{mod.label}</p>
                      <p className="font-round text-xs opacity-60" style={{ color: theme.text }}>{statsLine}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bubble text-xl" style={{ color: mod.color }}>{percent}%</p>
                      {growth && (
                        <p className="font-round text-xs font-bold" style={{ color: mod.color }}>
                          {growthEmoji(growth.level, growth.maxLevel)} Lv {growth.level}/{growth.maxLevel}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="progress-bar">
                    <motion.div
                      className="progress-fill"
                      style={{ background: `linear-gradient(90deg, ${mod.color}, ${mod.color}AA)` }}
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              )
            })}
          </motion.div>
        )}

        {/* ── CHALLENGE TAB ── */}
        {tab === 'quiz' && (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className="px-4">
            <div className="p-4 rounded-3xl shadow mb-4" style={{ background: theme.card }}>
              <p className="font-bubble text-lg mb-1" style={{ color: theme.text }}>🎯 Set Daily Challenge</p>
              <p className="font-round text-sm opacity-70 mb-3" style={{ color: theme.text }}>
                Choose a module {profileName || 'your child'} must complete today to unlock stickers!
              </p>

              {progress.dailyChallenge && (
                <div className="mb-3 p-3 rounded-2xl"
                  style={{ background: progress.challengeCompleted ? '#D1FAE5' : `${theme.primary}20` }}>
                  <p className="font-round text-sm font-bold" style={{ color: theme.text }}>
                    Current: {MODULES_INFO.find(m => m.id === progress.dailyChallenge)?.label}
                    {progress.challengeCompleted ? ' ✅ Completed!' : ' ⏳ In progress...'}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 mb-3">
                {MODULES_INFO.map(mod => (
                  <motion.button key={mod.id} whileTap={{ scale: 0.93 }}
                    onClick={() => setSelectedChallenge(mod.id)}
                    className="p-3 rounded-2xl text-left flex items-center gap-2"
                    style={{
                      background: selectedChallenge === mod.id ? mod.color : mod.color + '20',
                      border: `2px solid ${mod.color}`,
                    }}>
                    <span className="text-2xl">{mod.emoji}</span>
                    <span className="font-round text-xs font-bold"
                      style={{ color: selectedChallenge === mod.id ? 'white' : theme.text }}>
                      {mod.label}
                    </span>
                  </motion.button>
                ))}
              </div>

              <motion.button whileTap={{ scale: 0.9 }}
                onClick={handleSetChallenge}
                disabled={!selectedChallenge}
                className="w-full py-3 rounded-2xl font-bubble text-white disabled:opacity-40"
                style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
                Set Today's Challenge 🎯
              </motion.button>
            </div>

            {/* Session Timer */}
            <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
              <p className="font-bubble text-lg mb-1" style={{ color: theme.text }}>⏱ Session Timer</p>
              <p className="font-round text-sm opacity-70 mb-3" style={{ color: theme.text }}>
                Set how long {profileName || 'your child'} can play before a break reminder.
              </p>
              <div className="flex items-center gap-3 mb-2">
                <span className="font-bubble text-3xl" style={{ color: theme.primary }}>
                  {progress.sessionMinutes || 30}
                </span>
                <span className="font-round text-sm opacity-70" style={{ color: theme.text }}>minutes</span>
              </div>
              <input
                type="range" min={10} max={60} step={5}
                value={progress.sessionMinutes || 30}
                onChange={e => onUpdateProgress?.({ sessionMinutes: Number(e.target.value) })}
                className="w-full accent-purple-500"
              />
              <div className="flex justify-between font-round text-xs opacity-50 mt-1" style={{ color: theme.text }}>
                <span>10 min</span><span>60 min</span>
              </div>
            </div>

            {/* Sacred Stories toggle */}
            <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
              <div className="flex items-center justify-between">
                <div className="flex-1 pr-4">
                  <p className="font-bubble text-base mb-0.5" style={{ color: theme.text }}>🕉️ Sacred Stories</p>
                  <p className="font-round text-xs opacity-60" style={{ color: theme.text }}>
                    Show or hide the World Faiths & Stories module for this profile.
                  </p>
                </div>
                <button
                  onClick={() => onUpdateProgress?.({ hideSacred: !progress.hideSacred })}
                  className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
                  style={{ background: progress.hideSacred ? '#d1d5db' : '#8B00FF' }}
                >
                  <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"
                    style={{ transform: progress.hideSacred ? 'translateX(0)' : 'translateX(20px)' }} />
                </button>
              </div>
            </div>

            {/* Edit Player */}
            {onUpdateProfile && (
              <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
                <p className="font-bubble text-lg mb-3" style={{ color: theme.text }}>✏️ Edit Player</p>
                <label className="font-round text-xs opacity-60 mb-1 block" style={{ color: theme.text }}>Name</label>
                <input
                  value={profileDraft.name}
                  maxLength={14}
                  onChange={e => { setProfileDraft(d => ({ ...d, name: e.target.value })); setEditSaved(false) }}
                  className="w-full rounded-2xl px-4 py-3 font-round text-sm mb-3 outline-none"
                  style={{ background: theme.bg, border: `1.5px solid ${theme.primary}40`, color: theme.text }}
                />
                <label className="font-round text-xs opacity-60 mb-1 block" style={{ color: theme.text }}>Age Group</label>
                <select
                  value={profileDraft.ageGroup}
                  onChange={e => { setProfileDraft(d => ({ ...d, ageGroup: e.target.value })); setEditSaved(false) }}
                  className="w-full rounded-2xl px-4 py-3 font-round text-sm mb-3 outline-none"
                  style={{ background: theme.bg, border: `1.5px solid ${theme.primary}40`, color: theme.text }}
                >
                  <option value="toddler">Tiny Stars (3–4)</option>
                  <option value="early">Little Stars (4–6)</option>
                  <option value="junior">Super Kids (7–9)</option>
                </select>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  disabled={!profileDraft.name.trim()}
                  onClick={() => {
                    if (!profileDraft.name.trim()) return
                    onUpdateProfile({ name: profileDraft.name.trim(), ageGroup: profileDraft.ageGroup })
                    setEditSaved(true)
                  }}
                  className="w-full py-3 rounded-2xl font-bubble text-white disabled:opacity-40"
                  style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
                  {editSaved ? '✅ Saved!' : 'Save Changes'}
                </motion.button>
              </div>
            )}

            {/* Switch Profiles */}
            {onSwitchProfiles && (
              <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
                <p className="font-bubble text-lg mb-1" style={{ color: theme.text }}>👤 Switch Player</p>
                <p className="font-round text-sm opacity-70 mb-3" style={{ color: theme.text }}>
                  Go back to the player selection screen to add or switch profiles.
                </p>
                <motion.button whileTap={{ scale: 0.9 }}
                  onClick={() => { setUnlocked(false); onSwitchProfiles() }}
                  className="w-full py-3 rounded-2xl font-bubble text-white"
                  style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
                  Switch Player 👤
                </motion.button>
              </div>
            )}

            {/* Classroom Mode */}
            {onUpdateGuardian && (
              <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
                <div className="flex items-center justify-between">
                  <div className="flex-1 pr-4">
                    <p className="font-bubble text-base mb-0.5" style={{ color: theme.text }}>🏫 Classroom Mode</p>
                    <p className="font-round text-xs opacity-60 mb-1" style={{ color: theme.text }}>
                      Replace the home screen with a teacher dashboard — see every student's daily completion at a glance.
                    </p>
                    {classroomMode && (
                      <a href="/curriculum-map" target="_blank"
                        className="font-round text-xs underline"
                        style={{ color: theme.accent }}>
                        View Curriculum Alignment PDF →
                      </a>
                    )}
                  </div>
                  <button
                    onClick={() => onUpdateGuardian({ classroomMode: !classroomMode })}
                    className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
                    style={{ background: classroomMode ? '#6366F1' : '#d1d5db' }}
                  >
                    <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"
                      style={{ transform: classroomMode ? 'translateX(20px)' : 'translateX(0)' }} />
                  </button>
                </div>
              </div>
            )}

            {/* Log Out */}
            {onLogout && (
              <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
                <p className="font-bubble text-lg mb-1" style={{ color: theme.text }}>🔒 Log Out</p>
                <p className="font-round text-sm opacity-70 mb-3" style={{ color: theme.text }}>
                  End your parent session. You'll need your email and PIN to log back in.
                </p>
                <motion.button whileTap={{ scale: 0.9 }}
                  onClick={() => { setUnlocked(false); onLogout() }}
                  className="w-full py-3 rounded-2xl font-bubble text-white"
                  style={{ background: 'linear-gradient(135deg, #6B7280, #374151)' }}>
                  Log Out 🔒
                </motion.button>
              </div>
            )}

            {/* Reset */}
            <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
              <p className="font-bubble text-lg mb-1 text-red-500">⚠️ Reset Progress</p>
              <p className="font-round text-sm opacity-70 mb-3" style={{ color: theme.text }}>
                This will delete all of {profileName || 'this profile'}'s stars, stickers, sessions and progress. Cannot be undone!
              </p>
              {!showResetConfirm ? (
                <motion.button whileTap={{ scale: 0.9 }}
                  onClick={() => setShowResetConfirm(true)}
                  className="w-full py-3 rounded-2xl font-bubble text-white"
                  style={{ background: '#EF4444' }}>
                  Reset All Progress
                </motion.button>
              ) : (
                <div className="space-y-3">
                  <input
                    type="password"
                    inputMode="numeric"
                    value={resetPin}
                    onChange={e => setResetPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="Re-enter parent PIN"
                    className="w-full rounded-2xl border border-red-200 bg-white/70 px-4 py-3 text-center font-round font-bold outline-none"
                  />
                  <div className="flex gap-2">
                  <motion.button whileTap={{ scale: 0.9 }}
                    onClick={() => { setShowResetConfirm(false); setResetPin('') }}
                    className="flex-1 py-3 rounded-2xl font-bubble text-white"
                    style={{ background: '#9CA3AF' }}>
                    Cancel
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.9 }}
                    disabled={resetPin !== expectedPin}
                    onClick={() => { onReset(); setResetPin(''); setShowResetConfirm(false); setUnlocked(false); onBack() }}
                    className="flex-1 py-3 rounded-2xl font-bubble text-white"
                    style={{ background: resetPin === expectedPin ? '#DC2626' : '#FCA5A5' }}>
                    Yes, Reset!
                  </motion.button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── STICKERS TAB ── */}
        {tab === 'stickers' && (
          <motion.div key="stickers" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className="px-4">
            <div className="p-4 rounded-3xl shadow mb-4" style={{ background: theme.card }}>
              <p className="font-bubble text-lg mb-3" style={{ color: theme.text }}>🌟 Give a Sticker</p>
              <div className="grid grid-cols-4 gap-3 mb-4">
                {STICKER_TYPES.map(s => (
                  <motion.button key={s.emoji} whileTap={{ scale: 0.85 }}
                    onClick={() => onAddSticker({ type: 'gift', emoji: s.emoji, label: s.label })}
                    className="aspect-square rounded-2xl flex items-center justify-center text-3xl shadow"
                    style={{ background: theme.card, border: `2px solid ${theme.secondary}` }}>
                    {s.emoji}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-3xl shadow" style={{ background: theme.card }}>
              <p className="font-bubble text-lg mb-3" style={{ color: theme.text }}>
                Sticker Book ({progress.stickers?.length || 0})
              </p>
              {(progress.stickers?.length || 0) === 0
                ? <p className="font-round text-sm text-center opacity-50" style={{ color: theme.text }}>
                    No stickers yet! Keep playing to earn some!
                  </p>
                : (
                  <div className="flex flex-wrap gap-2">
                    {(progress.stickers || []).map((s, i) => (
                      <motion.div key={i}
                        initial={{ scale: 0 }} animate={{ scale: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="text-3xl w-12 h-12 flex items-center justify-center rounded-2xl shadow-sm"
                        style={{ background: theme.bg }}>
                        {s.emoji || '⭐'}
                      </motion.div>
                    ))}
                  </div>
                )
              }
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  )
}

