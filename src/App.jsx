import FloatDiscovery from './modules/FloatDiscovery.jsx'
import CollectionAdventure from './modules/CollectionAdventure.jsx'
import { ADVENTURE_PATH, nextAdventure } from './utils/collectionAdventure.js'
import { clearGuestDiscoveries, importGuestDiscoveries, readGuestDiscoveries, skipGuestImport } from './utils/guestDiscoveries.js'
import SimpleChildHome, { CHILD_ACTIVITIES } from './components/SimpleChildHome.jsx'
import ActivityReady from './components/ActivityReady.jsx'
import { useFirstSessionFunnel } from './hooks/useFirstSessionFunnel.js'
import ProfilePicnic from './components/ProfilePicnic.jsx'
import React, { useState, useEffect, useCallback, useRef } from 'react'
const ShadowDiscovery = React.lazy(() => import('./modules/ShadowDiscovery.jsx'))
const MixingLab = React.lazy(() => import('./modules/MixingLab.jsx'))
const FoundationPractice = React.lazy(() => import('./modules/FoundationPractice.jsx'))
const BumiMission = React.lazy(() => import('./modules/BumiMission.jsx'))
import { missionIdsFor, isBumiMission } from './utils/bumiMissionContent.js'
const ActivityLibrary = React.lazy(() => import('./components/ActivityLibrary.jsx'))
import { PRACTICE_IDS } from './utils/foundationPractice.js'
import { preservesGuidedDestination } from './utils/guidedNavigation.js'
import { isFaithContentAvailable } from './utils/foundationProfile.js'
import { AnimatePresence, motion } from 'framer-motion'

import { useProgress, loadStoredForProfile } from './hooks/useProgress'
import { useProfiles } from './hooks/useProfiles'
import { useGuardian } from './hooks/useGuardian'
import { useSpeech } from './hooks/useSpeech'
import { useSound } from './hooks/useSound'
import { triggerHaptic } from './hooks/useHaptic'
import { THEMES, applyTheme } from './themes'
import { logSessionStart, trackActivityComplete, trackEvent, trackRetentionOpen } from './utils/analytics'
import { recordActivationTelemetry, recordRetentionOpen } from './utils/retentionTelemetry.js'
import { STUDY_MODULES, getArcadeUnlockStatus, getTodayStudySessions, getTodayAdventureModules, getTodayLearningSessions } from './utils/arcadeUnlock'
import { PREMIUM_GATING_ENABLED, PREMIUM_FS2_MODULES } from './config/premiumContent.js'
import { usePremium } from './hooks/usePremium'
import PremiumLockModal from './components/PremiumLockModal'
import { formatLocalDate, formatYesterdayLocalDate } from './utils/date.js'
import { sendAutoDigest } from './utils/weeklyDigest.js'
import { getClassroomLesson, setClassroomLesson, clearClassroomLesson } from './utils/classroomLesson.js'
import { getTodayWorldEvent, isEventBonusCollected, markEventBonusCollected, WORLD_EVENT_BONUS } from './utils/worldEvent.js'
import { recordAdaptiveSession } from './utils/adaptiveLearning.js'
import { isUnscoredModule } from './utils/sessionAccuracy.js'
import { stopAllSpeech } from './lib/speechController.js'
import { CLASS_SESSION_KEY, loadCloudClassLesson } from './services/cloudStore.js'
import { getAssistant } from './assistants'
import { recordInterestComplete, recordInterestExit, recordInterestStart } from './utils/childInterest.js'
import { bindReturnDeepLinkProfile, clearReturnDeepLink, consumeReturnDeepLinkTarget, getReturnDeepLinkTarget, getReturnLinkRequest, needsReturnProfileChoice } from './utils/returnDeepLink.js'
import ReturnProfileChoice from './components/ReturnProfileChoice.jsx'
import { awardBloomCoin, canEarnBloomCoin } from './utils/avatarWorkshop.js'
import { hasCompletedFirstMission } from './utils/returnReminder.js'
import { getChildJourney, getChildJourneyCompletion } from './utils/childJourney.js'
import { getGuidedStarterMission } from './utils/starterPath.js'

import LandingPage from './pages/LandingPage'
import PilotPage from './pages/PilotPage'
import AgeGroupLanding from './components/AgeGroupLanding'
import GuardianSetup   from './components/GuardianSetup'
import GuardianLogin   from './components/GuardianLogin'
import TeacherSetup    from './components/TeacherSetup'
import SplashScreen    from './components/SplashScreen'
import AvatarSelector  from './components/AvatarSelector'
const Dashboard = React.lazy(() => import('./components/Dashboard'))
import JarvisOrb       from './components/JarvisOrb'
import ModuleArrival   from './components/ModuleArrival'
import AdventureModuleFrame from './components/AdventureModuleFrame'
const ParentZone = React.lazy(() => import('./components/ParentZone'))
import ProfileSelector from './components/ProfileSelector'
import SessionTimer    from './components/SessionTimer'
import MoodCheckIn     from './components/MoodCheckIn'
import SyncStatusBanner from './components/SyncStatusBanner'
import PrivacyPolicy from './components/PrivacyPolicy'
import PasswordReset from './components/PasswordReset'
import SchoolsPage from './pages/SchoolsPage'

const FounderDashboard = React.lazy(() => import('./pages/FounderDashboard.jsx'))
const ClassroomDashboard = React.lazy(() => import('./components/ClassroomDashboard'))
const CurriculumMap = React.lazy(() => import('./pages/CurriculumMap'))
import ClassLogin from './components/ClassLogin'
const WonderWorld = React.lazy(() => import('./components/WonderWorld'))

import MonsterReward, { MONSTERS } from './components/MonsterReward'

// Declared once here, not inside a render function: a lazy component created
// during render is a new component type each time, so every parent re-render
// would remount the whole age app and lose the child's place in an activity.
const KS2AppWithProfile     = React.lazy(() => import('./ks2/KS2App'))
const ToddlerAppWithProfile = React.lazy(() => import('./toddler/ToddlerApp'))

const SoundPop          = React.lazy(() => import('./modules/SoundPop'))
const StarCatch         = React.lazy(() => import('./modules/StarCatch'))
const NumberWorld       = React.lazy(() => import('./modules/NumberWorld'))
const StoryRoom         = React.lazy(() => import('./modules/StoryRoom'))
const DirectionalPuzzle = React.lazy(() => import('./modules/DirectionalPuzzle'))
const ShopGame          = React.lazy(() => import('./modules/ShopGame'))
const PiggyBankGame     = React.lazy(() => import('./modules/PiggyBankGame'))
const ShapeWorld        = React.lazy(() => import('./modules/ShapeWorld'))
const LittleDaVinci     = React.lazy(() => import('./modules/LittleDaVinci'))
const BodyParts         = React.lazy(() => import('./modules/BodyParts'))
const CuriousScience    = React.lazy(() => import('./modules/CuriousScience'))
const WorldGK           = React.lazy(() => import('./modules/WorldGK'))
const FunExercise       = React.lazy(() => import('./modules/FunExercise'))
const PlanetWorld       = React.lazy(() => import('./modules/PlanetWorld'))
const GameArcade        = React.lazy(() => import('./modules/GameArcade'))
const SacredStories     = React.lazy(() => import('./modules/SacredStories'))
const WonderWhy         = React.lazy(() => import('./modules/WonderWhy'))

const GAME_SCREENS = [
  'bumi-missions', ...missionIdsFor('early'),
  ...PRACTICE_IDS,
  'picnic-sharing', 'shadow-discovery', 'float-discovery', 'mixing-lab', 'basket', 'snacks', 'picnic', 'phonics', 'math', 'tricky', 'story', 'logic', 'shop', 'shapes',
  'davinci', 'anatomy', 'science', 'worldgk', 'exercise', 'planets', 'arcade', 'sacred', 'piggybank',
]

function getDailyGate(progress = {}, classroomLesson = null, premium = true) {
  const arcadeStatus = getArcadeUnlockStatus(progress, Date.now(), premium)
  const todayIds = new Set(getTodayLearningSessions(progress, Date.now(), premium).map(session => session.module))
  const [focusId, secondId] = getTodayAdventureModules(progress, classroomLesson, premium)
  const rewardId = arcadeStatus.unlocked ? 'arcade' : 'davinci'
  const steps = [focusId, secondId, rewardId]
  const isDone = id => {
    if (id === focusId || id === secondId) return todayIds.has(id)
    if (id === 'arcade') return arcadeStatus.unlocked
    return false
  }
  const nextId = steps.find(id => !isDone(id)) || steps[steps.length - 1]
  const availableIds = new Set(steps.filter(id => isDone(id) || id === nextId))

  return { availableIds, nextId }
}

function FloatingParticles({ avatar }) {
  const theme = THEMES[avatar] || THEMES.rumi
  const particles = theme.particles || ['✨']
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="fixed select-none"
          style={{
            left: `${(i * 11 + 3) % 92}%`,
            bottom: '-8%',
            fontSize: `${1.4 + (i % 3) * 0.5}rem`,
            opacity: 0.22,
          }}
          animate={{ y: [0, -(window.innerHeight * 1.25)], rotate: [0, 360] }}
          transition={{ duration: 9 + i * 2.2, repeat: Infinity, delay: i * 1.8, ease: 'linear' }}
        >
          {p}
        </motion.span>
      ))}
    </div>
  )
}

function Screen({ id, current, children, onMap, progress, onUpdateProgress, next = null, onActivityReady }) {
  return (
    <AnimatePresence mode="wait">
      {current === id && (
        <motion.div
          key={id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.12 } }}
          exit={{ opacity: 0, transition: { duration: 0.08 } }}
          className="relative z-10 min-h-screen"
        >
          <React.Suspense fallback={<LoadingSpinner/>}><ActivityReady moduleId={id} onReady={GAME_SCREENS.includes(id) ? onActivityReady : undefined}>{GAME_SCREENS.includes(id) && id!=='bumi-missions' && !isBumiMission(id) && !PRACTICE_IDS.includes(id) && !['picnic-sharing','float-discovery','shadow-discovery','mixing-lab','story'].includes(id) && !ADVENTURE_PATH.includes(id)
            ? <AdventureModuleFrame moduleId={id} ageGroup="early" progress={progress} onUpdateProgress={onUpdateProgress} onMap={onMap} next={next}>{children}</AdventureModuleFrame>
            : children}</ActivityReady></React.Suspense>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: 'var(--theme-bg, #13052c)' }}>
      <div className="flex gap-3">
        {['🌟', '⭐', '✨'].map((emoji, i) => (
          <motion.span
            key={i}
            className="text-4xl"
            animate={{ y: [0, -16, 0], rotate: [0, i % 2 ? 12 : -12, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
          >
            {emoji}
          </motion.span>
        ))}
      </div>
      <motion.p
        className="font-round text-sm font-bold text-white/70"
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.4, repeat: Infinity }}
      >
        Getting your adventure ready...
      </motion.p>
    </div>
  )
}

function DayCelebration({ profileName, avatar, onDone }) {
  const theme = THEMES[avatar] || THEMES.rumi
  useEffect(() => {
    const t = setTimeout(onDone, 4500)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-8 text-center"
      style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}
      onClick={onDone}
    >
      <motion.div initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}>
        <div className="text-8xl mb-4">🏆</div>
        <h2 className="font-bubble text-4xl shimmer-text mb-2">
          Amazing {profileName || 'Superstar'}!
        </h2>
        <p className="font-round text-lg mb-1" style={{ color: theme.text }}>
          You finished your adventure today!
        </p>
        <p className="font-round text-sm opacity-60" style={{ color: theme.text }}>
          Your adventure map has another trail ready! 🌟
        </p>
      </motion.div>
    </motion.div>
  )
}

function SharePrompt({ profileName, avatar, onDone }) {
  const theme = THEMES[avatar] || THEMES.rumi
  const [copied, setCopied] = useState(false)
  const url = 'https://bloomjuniors.com'
  const text = `${profileName} is learning with Bloom Juniors! 🌸 A fun app for kids ages 3–9.`

  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Bloom Juniors', text, url }) } catch {}
    } else {
      await navigator.clipboard.writeText(`${text} ${url}`).catch(() => {})
      setCopied(true)
      setTimeout(onDone, 1500)
      return
    }
    onDone()
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-8 text-center"
      style={{ background: 'rgba(0,0,0,0.75)' }}
      onClick={onDone}>
      <motion.div initial={{ scale: 0.8, y: 40 }} animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl p-7 text-center"
        style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})`, border: `1px solid ${theme.primary}50` }}>
        <div className="text-5xl mb-3">🌸</div>
        <h2 className="font-bubble text-gray-800 text-2xl mb-2">Know other parents?</h2>
        <p className="font-round text-gray-500 text-sm mb-6">
          Share Bloom Juniors with families who want fun learning for their kids
        </p>
        <motion.button whileTap={{ scale: 0.94 }} onClick={handleShare}
          className="w-full py-4 rounded-2xl font-bubble text-white text-lg mb-3"
          style={{ background: theme.primary }}>
          {copied ? '✓ Link copied!' : '📤 Share with friends'}
        </motion.button>
        <button onClick={onDone} className="font-round text-gray-400 text-xs">Maybe later</button>
      </motion.div>
    </motion.div>
  )
}

function AdventureStepBridge({ starsEarned, emoji, label, onContinue, avatar }) {
  const theme = THEMES[avatar] || THEMES.rumi
  useEffect(() => {
    const t = setTimeout(onContinue, 3500)
    return () => clearTimeout(t)
  }, [onContinue])
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-8 text-center"
      style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}
      onClick={onContinue}
    >
      <motion.div
        initial={{ scale: 0.7, y: 30 }} animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="flex flex-col items-center"
      >
        <motion.div
          animate={{ scale: [1, 1.25, 1], rotate: [0, -10, 10, 0] }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-7xl mb-3"
        >⭐</motion.div>
        <h2 className="font-bubble text-4xl text-white mb-1">Step done!</h2>
        {starsEarned > 0 && (
          <p className="font-round text-white/60 text-base mb-5">+{starsEarned} stars earned</p>
        )}
        <div
          className="rounded-[26px] px-6 py-4 mb-6 flex flex-col items-center gap-2"
          style={{ background: 'rgba(255,255,255,0.12)', border: '1.5px solid rgba(255,255,255,0.2)' }}
        >
          <p className="font-round text-white/55 text-xs font-bold uppercase tracking-widest">Up next</p>
          <span className="text-5xl">{emoji}</span>
          <p className="font-bubble text-white text-2xl">{label}</p>
        </div>
        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={onContinue}
          className="px-10 py-4 rounded-[24px] font-bubble text-xl text-white shadow-xl"
          style={{ background: theme.primary }}
        >
          Let's go! →
        </motion.button>
        <p className="font-round text-white/30 text-xs mt-4">Tap anywhere to continue</p>
      </motion.div>
    </motion.div>
  )
}

// ── Inner app — remounts fresh when profileId changes ─────────────────────────
export function AppWithProfile({ profileId, profileName, profileAgeGroup, parentPin, verifyParentPin, onSwitchProfiles, onQuickSwitch, profiles, onLogout, guardianEmail, onUpdateGuardian, onUpdateProfile, classroomMode, ageGroup, guardianId, schoolId, classId, className }) {
  const { progress, update, ready: progressReady, addStars, logSession, tickChallenge,
          ensureDailyChallenges, setAvatar, addSticker, setDailyChallenge, resetProgress } = useProgress(profileId)

  const [returnTarget] = useState(() => getReturnDeepLinkTarget(profileAgeGroup || 'early', window.location.search, profileId))
  useEffect(() => { if (returnTarget) consumeReturnDeepLinkTarget(profileAgeGroup || 'early', profileId) }, [returnTarget, profileAgeGroup, profileId])
  const [screen, setScreen] = useState(returnTarget || 'splash')
  const faithAvailable = progressReady && isFaithContentAvailable(progress)
  const { activityTapped, activityStarted } = useFirstSessionFunnel({ profileId, ageGroup: 'early', progress, ready: progressReady, update, homeVisible: screen === 'home', classroomMode })
  const [moduleArrival, setModuleArrival] = useState(returnTarget || null)
  const [newMonster, setNewMonster] = useState(null)
  const [celebrating, setCelebrating] = useState(false)
  const [adventureBridge, setAdventureBridge] = useState(null)
  const [sessionLocked, setSessionLocked] = useState(false)
  const [lockPinInput, setLockPinInput] = useState('')
  const [lockPinError, setLockPinError] = useState(false)
  const [sessionTimerKey, setSessionTimerKey] = useState(0)
  const sessionLockHeadingRef = useRef(null)
  useEffect(() => { if (sessionLocked) sessionLockHeadingRef.current?.focus() }, [sessionLocked])
  const [lockedModule, setLockedModule] = useState(null)
  const { speak } = useSpeech()
  const { resume } = useSound()
  const { premium } = usePremium()
  // During beta (PREMIUM_GATING_ENABLED=false) everyone has full access.
  // Classroom/school accounts always have full access (school licence).
  const hasAllAccess = !PREMIUM_GATING_ENABLED || classroomMode || premium
  const hasAllAccessRef = useRef(hasAllAccess)
  useEffect(() => { hasAllAccessRef.current = hasAllAccess }, [hasAllAccess])
  const theme = THEMES[progress.avatar] || THEMES.rumi
  const screenEntryRef      = useRef(null)
  const progressRef         = useRef(progress)
  const timersRef           = useRef(new Set())
  const screenRef           = useRef(screen)
  const [classroomLesson, setLessonState] = useState(() => classroomMode && guardianId ? getClassroomLesson(guardianId) : null)
  // Free samples finished on this device before the parent signed up.
  const [guestFound, setGuestFound] = useState(() => {
    if (classroomMode) return []
    try { return readGuestDiscoveries(localStorage, profileId || 'local') } catch { return [] }
  })
  const pendingGuestImport = useRef(null)
  const [guestImportStatus, setGuestImportStatus] = useState('')
  useEffect(() => {
    if (guestFound.length) trackEvent('guest_import_offer', { samples: guestFound.map(item => item.id).join(',') })
  // offered once per visit to this child's home
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const acceptGuestImport = useCallback(() => {
    if (pendingGuestImport.current) return
    const found = guestFound
    const at = Date.now()
    pendingGuestImport.current = { at, found }
    setGuestImportStatus('saving')
    update(p => importGuestDiscoveries(p, found, at))
  }, [guestFound, update])
  useEffect(() => {
    const attempt = pendingGuestImport.current
    if (!attempt || progress.guestImport?.at !== attempt.at) return
    pendingGuestImport.current = null
    // Keep the original until the profile copy is confirmed in device storage.
    if (loadStoredForProfile(profileId)?.guestImport?.at !== attempt.at) {
      setGuestImportStatus('error')
      return
    }
    clearGuestDiscoveries(localStorage, attempt.found)
    const found = attempt.found
    trackEvent('guest_import_accept', { samples: found.map(item => item.id).join(',') })
    setGuestFound([])
    setGuestImportStatus('saved')
  }, [progress.guestImport, profileId])
  const skipGuest = useCallback(() => {
    try { skipGuestImport(localStorage, profileId || 'local', guestFound) } catch {}
    trackEvent('guest_import_skip', { samples: guestFound.map(item => item.id).join(',') })
    setGuestFound([])
  }, [guestFound, profileId])
  const classroomLessonRef = useRef(classroomLesson)

  useEffect(() => { progressRef.current = progress }, [progress])
  useEffect(() => {
    screenRef.current = screen
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [screen])
  useEffect(() => {
    if (!returnTarget) return
    screenEntryRef.current = Date.now()
    update(p => ({ ...p, childInterest: recordInterestStart(p.childInterest, returnTarget, { source: 'notification' }) }))
  // run once for the consumed return target
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!classroomMode || !guardianId || !schoolId || screen !== 'home') return
    let active = true
    const refreshLesson = () => loadCloudClassLesson(schoolId, className || '', formatLocalDate(), classId || null)
      .then(moduleIds => {
        if (!active) return
        if (moduleIds) setClassroomLesson(guardianId, moduleIds)
        else clearClassroomLesson(guardianId)
        classroomLessonRef.current = moduleIds
        setLessonState(moduleIds)
      })
      .catch(() => {})
    refreshLesson()
    window.addEventListener('focus', refreshLesson)
    return () => { active = false; window.removeEventListener('focus', refreshLesson) }
  }, [classroomMode, guardianId, schoolId, classId, className, screen])

  // Clean up all pending timers on unmount
  useEffect(() => () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current.clear()
  }, [])

  const defer = useCallback((fn, ms) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id)
      fn()
    }, ms)
    timersRef.current.add(id)
    return id
  }, [])

  useEffect(() => {
    if (progress.avatar) applyTheme(progress.avatar)
  }, [progress.avatar])

  useEffect(() => {
    // Login streak — increment if first visit of this calendar day
    const todayStr = formatLocalDate()
    update(p => {
      if (p.lastLoginDate === todayStr) return { ...p, lastVisit: Date.now() }
      const yStr = formatYesterdayLocalDate()
      const streak = p.lastLoginDate === yStr ? (p.loginStreak || 0) + 1 : 1
      return { ...p, lastVisit: Date.now(), loginStreak: streak, lastLoginDate: todayStr }
    })
    ensureDailyChallenges()
    if (!classroomMode) {
      const retention = trackRetentionOpen({ profileId, ageGroup: profileAgeGroup || 'early' })
      if (retention?.isNewDay) {
        update(p => ({
          ...p,
          retentionTelemetry: recordRetentionOpen(p.retentionTelemetry, {
            date: retention.today,
            source: retention.returnSource,
            at: Date.now(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          }),
        }))
      }
    }
    // Fire-and-forget owner usage ping.
    logSessionStart({ profileName, avatar: progress.avatar })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (progressReady) void sendAutoDigest({ profileId, progress, profileName, parentEmail: guardianEmail, ageGroup: 'early' })
  // run once per profile mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId, guardianEmail, progressReady])

  // Intercept browser back button — push once on mount, reads current screen via ref to avoid
  // re-registering on every navigation (which stacks phantom history entries)
  useEffect(() => {
    history.pushState({ bloom: true }, '')
    const handlePop = () => {
      history.pushState({ bloom: true }, '')
      if (GAME_SCREENS.includes(screenRef.current)) {
        const previousScreen = screenRef.current
        update(p => ({ ...p, childInterest: recordInterestExit(p.childInterest, previousScreen) }))
        setModuleArrival(null)
        setScreen('home')
      }
    }
    window.addEventListener('popstate', handlePop)
    return () => window.removeEventListener('popstate', handlePop)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update])

  const todayKey = formatLocalDate()

  const moodLog = progress.moodLog || []
  const moodLoggedToday = moodLog.some(entry => entry.date === todayKey)

  const handleSplashDone = useCallback(() => {
    if (!progress.avatar) {
      setAvatar('yaagvi')
      applyTheme('yaagvi')
      setScreen('home')
      return
    }
    setScreen('home')
  }, [progress, setAvatar])

  const handleMoodComplete = useCallback((mood) => {
    update(p => {
      const existing = p.moodLog || []
      const next = [...existing.filter(e => e.date !== todayKey), { date: todayKey, mood: mood.key, emoji: mood.emoji, at: Date.now() }]
      return { ...p, moodLog: next.slice(-60) }
    })
    setScreen('home')
  }, [update, todayKey])

  const handleAvatarSelect = useCallback((key) => {
    resume()
    setAvatar(key)
    applyTheme(key)
    const assistant = getAssistant(key)
    speak(`${assistant.name} is ready. I will stay with you and help you through each activity.`, { mood: 'guide' })
    defer(() => setScreen(moodLoggedToday ? 'home' : 'mood'), 900)
  }, [setAvatar, speak, resume, moodLoggedToday, defer])

  // Core tabs are always accessible — only adventure shortcut modules go through the gate
  const GATE_FREE_SCREENS = new Set([...PRACTICE_IDS, 'picnic-sharing', 'shadow-discovery', 'float-discovery', 'mixing-lab', 'basket', 'snacks', 'picnic', 'phonics', 'math', 'story', 'tricky', 'shapes', 'logic'])

  const navigate = useCallback((to, interestSource = 'choice') => {
    if (to === 'sacred' && !faithAvailable) return
    if (GAME_SCREENS.includes(to)) activityTapped(to)
    stopAllSpeech('navigation')
    resume()
    triggerHaptic('tap')
    const previousScreen = screenRef.current
    if (to === 'home' && GAME_SCREENS.includes(previousScreen)) {
      update(p => ({ ...p, childInterest: recordInterestExit(p.childInterest, previousScreen) }))
    }
    if (sessionLocked && GAME_SCREENS.includes(to)) return
    // Premium gate (no-op while PREMIUM_GATING_ENABLED is false / beta)
    if (!hasAllAccessRef.current && PREMIUM_FS2_MODULES.has(to)) {
      setLockedModule(to)
      return
    }
    if (GAME_SCREENS.includes(to) && to!=='bumi-missions' && !isBumiMission(to) && !GATE_FREE_SCREENS.has(to) && !preservesGuidedDestination(interestSource)) {
      const gate = getDailyGate(progress, classroomLessonRef.current, hasAllAccessRef.current)
      if (!gate.availableIds.has(to)) {
        setScreen(gate.nextId || 'home')
        return
      }
    }
    if (GAME_SCREENS.includes(to)) {
      screenEntryRef.current = Date.now()
      update(p => ({ ...p, childInterest: recordInterestStart(p.childInterest, to, { source: interestSource }) }))
      let skipArrival = false
      try { skipArrival = sessionStorage.getItem('bloom_living_launch') === to; if (skipArrival) sessionStorage.removeItem('bloom_living_launch') } catch {}
      setModuleArrival(to==='bumi-missions' || isBumiMission(to) || PRACTICE_IDS.includes(to) || ADVENTURE_PATH.includes(to) || ['picnic-sharing','float-discovery','shadow-discovery','mixing-lab','story'].includes(to) || skipArrival || ['first-mission', 'starter-path', 'library'].includes(interestSource) ? null : to)
    } else {
      setModuleArrival(null)
    }
    setScreen(to)
  }, [resume, progress, sessionLocked, update, activityTapped, faithAvailable])

  useEffect(() => {
    if (screen === 'sacred' && progressReady && !faithAvailable) navigate('home')
  }, [screen, progressReady, faithAvailable, navigate])

  const nextAfter = id => {
    if (classroomMode) return null
    const nextId = getChildJourney(progress, 'early', CHILD_ACTIVITIES).current?.id
    if (nextId === id) return null
    const activity = CHILD_ACTIVITIES.find(item => item.id === nextId)
    return activity ? { id: nextId, label: activity.name, icon: activity.symbol, onGo: () => navigate(nextId, 'library') } : null
  }
  const finishNext = id => { const next = nextAfter(id); return next ? { nextLabel: `Next: ${next.label} →`, onNext: next.onGo } : {} }

  const handleAddStars = useCallback((module, rawCount, sessionData = {}) => {
    const count = Math.max(0, Number(rawCount) || 0)
    addStars(module, count)
    if (count > 0) triggerHaptic('star')
    trackActivityComplete(module, 'early', profileId)
    // Daily world event bonus (once per day, on the featured module)
    const event = getTodayWorldEvent(hasAllAccessRef.current)
    if (module === event.moduleId && !isEventBonusCollected(profileId)) {
      markEventBonusCollected(profileId)
      addStars('event', WORLD_EVENT_BONUS)
    }
    // Bonus award modules (dailygift, event) don't log game sessions
    const isBonusModule = module === 'dailygift' || module === 'event'
    const unscored = isUnscoredModule(module, 'early')
    const { total = 0, correct = 0, struggles = [], stayOnModule = false, suppressCompletionModal = false } = sessionData
    const coinDate = formatLocalDate()
    const coinAwarded = !isBonusModule && count > 0 &&
      canEarnBloomCoin(progressRef.current.avatarWorkshop, module, coinDate)
    if (coinAwarded) trackEvent('bloom_coin_earned', { module, age_group: 'early' })
    let learningEventId = ''
    if (!isBonusModule) {
      if (count > 0) {
        update(p => awardBloomCoin(p, module, coinDate).progress)
      }
      const duration = screenEntryRef.current
        ? Math.round((Date.now() - screenEntryRef.current) / 1000)
        : 0
      screenEntryRef.current = stayOnModule ? Date.now() : null
      const accuracy = unscored ? null : total > 0 ? Math.round((correct / total) * 100) : 0
      logSession({
        module,
        stars: count,
        ...(unscored ? {} : { total, correct, accuracy }),
        duration,
        date: Date.now(),
        struggles,
        ...(module === 'story' ? { storyId: sessionData.storyId, storyTitle: sessionData.storyTitle, pagesViewed: sessionData.pagesViewed, phonicsFound: sessionData.phonicsFound } : {}),
        ...(module === 'exercise' ? { exerciseSequencesPlayed: sessionData.exerciseSequencesPlayed } : {}),
        ...(Number.isFinite(Number(sessionData.firstTryCorrect))
          ? { firstTryCorrect: Number(sessionData.firstTryCorrect) }
          : {}),
        ...(Number.isFinite(Number(sessionData.supportedCorrect))
          ? { supportedCorrect: Number(sessionData.supportedCorrect) }
          : {}),
        ...(Number.isFinite(Number(sessionData.completedCorrect))
          ? { completedCorrect: Number(sessionData.completedCorrect) }
          : {}),
        ...(sessionData.foundationStrands ? { foundationStrands: sessionData.foundationStrands } : {}),
        ...(sessionData.foundationArcs ? { foundationArcs: sessionData.foundationArcs } : {}),
        ...(sessionData.foundationLessonId ? { foundationLessonId: sessionData.foundationLessonId } : {}),
      })
      if (!unscored) update(p => recordAdaptiveSession(p, module, { total, correct, struggles, duration, questionSignatures: sessionData.questionSignatures || [] }))
      update(p => {
        const completed = recordInterestComplete(p.childInterest, module, { duration, score: count })
        return { ...p, childInterest: stayOnModule ? recordInterestStart(completed, module, { source: 'replay', at: Date.now() + 1 }) : completed }
      })
      tickChallenge({ module, stars: count, accuracy, total, correct })
      learningEventId = `learning:${profileId || 'local'}:${module}:${Date.now()}`
      window.dispatchEvent(new CustomEvent('yaagvi:celebrate', { detail: { module, stars: count, eventId: learningEventId } }))
    }

    // Use latest progress from ref to avoid stale-closure reads
    const latest = progressRef.current
    const firstMission = !hasCompletedFirstMission(latest)

    if (firstMission && !isBonusModule) {
      update(p => ({
        ...p,
        retentionTelemetry: recordActivationTelemetry(p.retentionTelemetry, {
          type: 'activation_first_mission_completed',
          date: formatLocalDate(),
          module,
          at: Date.now(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        }),
      }))
      trackEvent('activation_first_mission_completed', { age_group: 'early', module })
    }
    const prevTotal = latest.totalStars || 0
    const nextTotal = prevTotal + count
    const justUnlocked = MONSTERS.find(m => prevTotal < m.stars && nextTotal >= m.stars)
    if (justUnlocked) {
      triggerHaptic('levelUp')
      defer(() => setNewMonster(justUnlocked), 1800)
    }
    // Persist puzzle level progress
    if (module === 'logic' && sessionData.maxLevel !== undefined) {
      update(p => ({
        ...p,
        logic: { ...p.logic, maxLevel: Math.max(p.logic?.maxLevel || 0, sessionData.maxLevel) }
      }))
    }
    // Persist per-operation play count for math difficulty scaling
    if (module === 'math' && sessionData.op) {
      update(p => ({
        ...p,
        math: {
          ...p.math,
          opPlayed: {
            ...(p.math?.opPlayed || {}),
            [sessionData.op]: (p.math?.opPlayed?.[sessionData.op] || 0) + 1,
          },
        },
      }))
    }
    // Shape World quizzes widen from the 4th and 7th quiz
    if (module === 'shapes' && sessionData.quiz) {
      update(p => ({ ...p, shapes: { ...p.shapes, quizPlayed: (p.shapes?.quizPlayed || 0) + 1 } }))
    }
    // Persist session count for tricky-words word-set progression
    if (module === 'tricky') {
      update(p => ({
        ...p,
        tricky: { ...p.tricky, sessionsPlayed: (p.tricky?.sessionsPlayed || 0) + 1 },
      }))
    }
    // Persist session count for phonics sound-set progression
    if (module === 'phonics') {
      update(p => ({
        ...p,
        phonics: { ...p.phonics, sessionsPlayed: (p.phonics?.sessionsPlayed || 0) + 1 },
      }))
    }
    if (module === 'story' && sessionData.storyId) {
      update(p => {
        const storyStats = p.story?.storyStats || {}
        const existing = storyStats[sessionData.storyId] || {}
        return {
          ...p,
          story: {
            ...p.story,
            booksRead: (p.story?.booksRead || 0) + 1,
            lastBook: sessionData.storyTitle || sessionData.storyId,
            lastStoryId: sessionData.storyId,
            storyStats: {
              ...storyStats,
              [sessionData.storyId]: {
                ...existing,
                title: sessionData.storyTitle,
                difficulty: sessionData.storyDifficulty || 1,
                readCount: (existing.readCount || 0) + 1,
                phonicsFound: Math.max(existing.phonicsFound || 0, sessionData.phonicsFound || 0),
                lastReadAt: Date.now(),
              },
            },
          },
        }
      })
    }
    if (latest.dailyChallenge === module && !latest.challengeCompleted) {
      update(p => ({ ...p, challengeCompleted: true }))
      addSticker({ type: 'challenge', emoji: '🏆' })
    }
    if (!stayOnModule && !isBonusModule) {
      if (!suppressCompletionModal) {
        window.dispatchEvent(new CustomEvent('bloom:game-complete', {
          detail: {
            module,
            stars: count,
            ...(unscored ? {} : { total, correct }),
            ...(sessionData.firstTryCorrect !== undefined ? {
              firstTryCorrect: sessionData.firstTryCorrect,
              supportedCorrect: sessionData.supportedCorrect,
            } : {}),
            eventId: learningEventId,
            firstMission,
            starterPath: classroomMode ? null : getChildJourneyCompletion(latest, 'early', module, CHILD_ACTIVITIES),
            reward: coinAwarded ? '+1 Bloom Coin for your Avatar Workshop!' : 'Your learning journey is saved.',
          },
        }))
      }
      return
    }
    const skyshipEngineMissionActive =
      module === 'math' &&
      latest.adventure?.skyship?.engineMissionStarted &&
      !latest.adventure?.skyship?.engineColour
    if (!stayOnModule && skyshipEngineMissionActive) {
      defer(() => setScreen('home'), 1500)
      return
    }
    if (!stayOnModule) {
      // Adventure bridge — guide child from step 1 to step 2 without returning to the menu
      const [focusId, secondId] = getTodayAdventureModules(latest, classroomLessonRef.current, hasAllAccessRef.current)
      const doneIds = new Set(getTodayLearningSessions(latest, Date.now(), hasAllAccessRef.current).map(s => s.module))
      if (module === focusId && !doneIds.has(secondId)) {
        const nextMod = getArcadeUnlockStatus(latest, Date.now(), hasAllAccessRef.current).assignedModules.find(m => m.id === secondId)
        if (nextMod) {
          defer(() => {
            setScreen('home')
            setAdventureBridge({ starsEarned: count, nextModuleId: secondId, emoji: nextMod.emoji, label: nextMod.label })
          }, 1500)
          return
        }
      }
    }
    if (!stayOnModule) {
      // Check if daily adventure is now complete (2+ core modules done today)
      const CORE_MODULES = ['math', 'phonics', 'tricky', 'story', 'logic', 'shapes']
      const todayKey = formatLocalDate()
      const doneToday = CORE_MODULES.filter(m =>
        m === module ? true : latest[m]?.lastPlayedDate === todayKey
      ).length
      const celebKey = `cel_${todayKey}_${profileId}`
      if (doneToday >= 2 && !sessionStorage.getItem(celebKey)) {
        sessionStorage.setItem(celebKey, '1')
        defer(() => { setScreen('home'); setCelebrating(true) }, 1500)
        return
      }
    }
    defer(() => setScreen(stayOnModule ? module : 'home'), 1500)
  }, [addStars, logSession, tickChallenge, update, addSticker, speak, profileName, profileId, defer, classroomMode])

  const handleUpdateProgress = useCallback((patch) => {
    update(p => {
      const resolved = typeof patch === 'function' ? patch(p) : patch
      return { ...p, ...resolved }
    })
  }, [update])

  // Keep the floating guide on the optional guided dashboard.
  const showJarvis = screen === 'journey'
  const showTimer  = !['splash', 'avatar'].includes(screen) && progress.avatar
  if(!progressReady&&GAME_SCREENS.includes(screen))return <main className="grid min-h-screen place-content-center gap-5 bg-[#eef3e6] p-6 text-center"><p role="status">Bumi is finding your saved place...</p><button className="min-h-12 rounded-xl bg-white px-6 font-bold" onClick={()=>navigate('home')}>Home</button></main>

  return (
    <div className="relative overflow-hidden" style={{ minHeight: '100dvh', background: 'var(--theme-bg)' }}>
      <SyncStatusBanner />
      {screen === 'splash' && <SplashScreen onDone={handleSplashDone} />}

      {progress.avatar && screen !== 'splash' && <FloatingParticles avatar={progress.avatar} />}

      <AnimatePresence>
        {moduleArrival && screen === moduleArrival && (moduleArrival !== 'sacred' || faithAvailable) && (
          <ModuleArrival
            moduleId={moduleArrival}
            profileName={profileName}
            onStart={() => setModuleArrival(null)}
            onBack={() => navigate('home')}
          />
        )}
        {adventureBridge && (
          <AdventureStepBridge
            key="bridge"
            starsEarned={adventureBridge.starsEarned}
            emoji={adventureBridge.emoji}
            label={adventureBridge.label}
            avatar={progress.avatar}
            onContinue={() => {
              const nextId = adventureBridge.nextModuleId
              setAdventureBridge(null)
              navigate(nextId)
            }}
          />
        )}
        {celebrating && (
          <DayCelebration
            profileName={profileName}
            avatar={progress.avatar}
            onDone={() => setCelebrating(false)}
          />
        )}
      </AnimatePresence>

      <Screen id="avatar" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}>
        <AvatarSelector currentAvatar={progress.avatar} onSelect={handleAvatarSelect} profileName={profileName} />
      </Screen>

      {screen === 'mood' && (
        <MoodCheckIn avatar={progress.avatar} profileName={profileName} onComplete={handleMoodComplete} onSkip={() => handleMoodComplete({ key: 'skipped', emoji: '⏭️' })} />
      )}

      <Screen id="home" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}>
        {classroomMode ? <Dashboard avatar={progress.avatar} progress={progress} profileName={profileName}
          onNavigate={navigate} onLongPress={() => navigate('parent')} onSwitchProfiles={onSwitchProfiles}
          onQuickSwitch={onQuickSwitch} onAddStars={handleAddStars} onUpdateProgress={handleUpdateProgress}
          profiles={profiles} activeProfileId={profileId} classroomLesson={classroomLesson} /> :
          <SimpleChildHome profileName={profileName} connected sessions={progress.sessions || []}
            progress={progress} nextId={nextAdventure(progress)} hasPicnic={Boolean(progress.picnic?.state?.report)}
            onLaunch={id => navigate(id, 'library')} onParents={() => navigate('parent')}
            onSwitchProfiles={onSwitchProfiles} onMoreActivities={() => navigate('library')}
            guestDiscoveries={guestFound} guestImportStatus={guestImportStatus} onKeepGuest={acceptGuestImport} onSkipGuest={skipGuest} />}
      </Screen>
      <Screen id="float-discovery" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}><FloatDiscovery progress={progress} update={update} onNext={() => navigate('shadow-discovery')} onBack={() => navigate('home')} /></Screen>
      {['bumi-missions',...missionIdsFor('early')].map(id=><Screen key={id} id={id} current={screen} onActivityReady={activityStarted}><BumiMission id={id} ageGroup="early" progress={progress} update={update} onBack={()=>navigate('home')} onLaunch={next=>navigate(next,'library')}/></Screen>)}
      <Screen id="shadow-discovery" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}><React.Suspense fallback={<LoadingSpinner/>}><ShadowDiscovery progress={progress} update={update} onBack={() => navigate('home')} {...finishNext('shadow-discovery')} /></React.Suspense></Screen>
      <Screen id="mixing-lab" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}><React.Suspense fallback={<LoadingSpinner/>}><MixingLab progress={progress} update={update} onBack={() => navigate('home')} {...finishNext('mixing-lab')} /></React.Suspense></Screen>
      {PRACTICE_IDS.map(id => <Screen key={id} id={id} current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}><React.Suspense fallback={<LoadingSpinner/>}><FoundationPractice id={id} progress={progress} update={update} onBack={() => navigate('home')} {...finishNext(id)}/></React.Suspense></Screen>)}
      <Screen id="picnic" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}>
        <ProfilePicnic progress={progress} update={update} onBack={() => navigate('home')} onNext={() => navigate('basket')} />
      </Screen>
      {['basket', 'snacks', 'picnic-sharing'].map(id => <Screen id={id} current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} key={id}>
        <CollectionAdventure id={id} progress={progress} update={update} onBack={() => navigate('home')}
          onNext={() => navigate(id === 'basket' ? 'snacks' : 'phonics')} />
      </Screen>)}
      <Screen id="library" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}>
        <ActivityLibrary ageGroup="early" progress={progress}
          onLaunch={id => navigate(id, 'library')} onHome={() => navigate('home')}
          onGuided={() => navigate('journey')} onParents={() => navigate('parent')} />
      </Screen>
      <Screen id="journey" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}>
        <button className="relative z-20 rounded-xl bg-white px-5 py-3 m-3 font-bold text-green-900" onClick={() => navigate('home')}>Back to my home</button>
        <Dashboard
          avatar={progress.avatar} progress={progress}
          profileName={profileName}
          onNavigate={navigate}
          onLongPress={() => navigate('parent')}
          onSwitchProfiles={onSwitchProfiles}
          onQuickSwitch={onQuickSwitch}
          onAddStars={handleAddStars}
          onUpdateProgress={handleUpdateProgress}
          profiles={profiles}
          activeProfileId={profileId}
        />
      </Screen>

      <React.Suspense fallback={<LoadingSpinner />}>
      <Screen id="phonics" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')} next={nextAfter('phonics')}>
        <SoundPop avatar={progress.avatar} progress={progress}
          onUpdateProgress={update}
          starterMission={getGuidedStarterMission(progress, 'phonics', progress.childInterest?.active?.source)}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="math" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')} next={nextAfter('math')}>
        <NumberWorld avatar={progress.avatar} progress={progress}
          onUpdateProgress={update}
          starterMission={getGuidedStarterMission(progress, 'math', progress.childInterest?.active?.source)}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="tricky" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <StarCatch avatar={progress.avatar} progress={progress}
          onUpdateProgress={update}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="story" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')} next={nextAfter('story')}>
        <StoryRoom avatar={progress.avatar} progress={progress}
          profileName={profileName}
          onExplore={() => navigate('shadow-discovery')}
          onAddStars={handleAddStars} onBack={() => navigate('home')}
          onUpdateProgress={handleUpdateProgress} />
      </Screen>

      <Screen id="logic" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')} next={nextAfter('logic')}>
        <DirectionalPuzzle avatar={progress.avatar} progress={progress}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="shop" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <ShopGame avatar={progress.avatar} progress={progress}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')}
          onUpdateProgress={handleUpdateProgress} />
      </Screen>

      <Screen id="piggybank" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <PiggyBankGame
          ageGroup="early"
          avatar={progress.avatar}
          profileName={profileName}
          onBack={() => navigate('home')}
          onComplete={({ correct, total, stars }) => handleAddStars('piggybank', stars, {
            total,
            correct,
            struggles: [],
          })}
        />
      </Screen>

      <Screen id="shapes" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')} next={nextAfter('shapes')}>
        <ShapeWorld avatar={progress.avatar} progress={progress}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="davinci" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <LittleDaVinci avatar={progress.avatar} progress={progress}
          profileName={profileName}
          onAddStars={handleAddStars}
          onUpdateProgress={handleUpdateProgress}
          onBack={() => navigate('home')} />
      </Screen>

      <Screen id="anatomy" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <BodyParts avatar={progress.avatar}
          progress={progress} onUpdateProgress={update}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="science" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <CuriousScience avatar={progress.avatar}
          profileName={profileName}
          progress={progress}
          onUpdateProgress={handleUpdateProgress}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="wonderwhy" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <WonderWhy
          profileName={profileName}
          progress={progress}
          onUpdateProgress={handleUpdateProgress}
          onAddStars={handleAddStars}
          onBack={() => navigate('home')}
        />
      </Screen>

      <Screen id="worldgk" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <WorldGK avatar={progress.avatar}
          profileName={profileName}
          ageGroup={profileAgeGroup || 'early'}
          progress={progress}
          onUpdateProgress={handleUpdateProgress}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="exercise" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <FunExercise avatar={progress.avatar}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="planets" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <PlanetWorld avatar={progress.avatar}
          progress={progress} onUpdateProgress={update}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="arcade" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <GameArcade avatar={progress.avatar} progress={progress}
          profileName={profileName}
          onAddStars={handleAddStars} onBack={() => navigate('home')}
          onNavigate={navigate}
          onUpdateProgress={handleUpdateProgress} />
      </Screen>

      {screen === 'sacred' && !progressReady && <p role="status">Loading your saved choices...</p>}
      <Screen id="sacred" current={faithAvailable ? screen : null} onActivityReady={moduleArrival === screen ? undefined : activityStarted} progress={progress} onUpdateProgress={update} onMap={() => navigate('home')}>
        <SacredStories avatar={progress.avatar}
          profileName={profileName}
          profileId={profileId}
          ageGroup={ageGroup}
          progress={progress}
          onUpdateProgress={handleUpdateProgress}
          onAddStars={handleAddStars} onBack={() => navigate('home')} />
      </Screen>

      <Screen id="wonderworld" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}>
        <WonderWorld ageGroup="early" progress={progress} profileName={profileName} onUpdateProgress={handleUpdateProgress} onBack={() => navigate('home')} />
      </Screen>
      </React.Suspense>

      <Screen id="parent" current={screen} onActivityReady={moduleArrival === screen ? undefined : activityStarted}>
        <ParentZone
          progressReady={progressReady}
          avatar={progress.avatar} progress={progress}
          profileId={profileId}
          profileName={profileName}
          profileAgeGroup={profileAgeGroup}
          parentPin={parentPin}
          verifyParentPin={verifyParentPin}
          onBack={() => navigate('home')}
          onSetChallenge={setDailyChallenge}
          onAddSticker={addSticker}
          onReset={resetProgress}
          onSwitchProfiles={onSwitchProfiles}
          onUpdateProgress={handleUpdateProgress}
          onUpdateProfile={onUpdateProfile}
          onLogout={onLogout}
          guardianEmail={guardianEmail}
          onUpdateGuardian={onUpdateGuardian}
          classroomMode={classroomMode}
        />
      </Screen>

      {showJarvis && progress.avatar && (
        <JarvisOrb
          avatar={progress.avatar}
          currentScreen={screen}
          profileName={profileName}
          progress={progress}
          profileId={profileId}
          tourId="early-v1"
          tourVideo="/tours/yaagvi-tour-4-6.mp4"
          tourSteps={[
            {
              title: 'Start with today',
              body: 'This learning world is for phonics, numbers, stories, shapes, puzzles, art, science, and movement.',
              tip: 'For ages 4 to 6, the daily adventure gives one clear starting point.',
            },
            {
              title: 'Follow the adventure',
              body: 'The daily path unlocks activities in a simple order, so there are not too many choices at once.',
              tip: 'Start at the first unlocked activity.',
            },
            {
              title: 'Listen and try',
              body: 'Yaagvi can read prompts, explain what to do, and cheer after correct answers.',
              tip: 'Tap Yaagvi once on iPhone or iPad to start voice.',
            },
            {
              title: 'Earn rewards',
              body: 'Stars, stickers, daily challenges, and arcade rewards help learning feel like a game.',
              tip: 'Small daily wins build the habit.',
            },
          ]}
        />
      )}


      <AnimatePresence>
        {newMonster && (
          <MonsterReward
            key={newMonster.id}
            monster={newMonster}
            onClose={() => setNewMonster(null)}
          />
        )}
      </AnimatePresence>

      <PremiumLockModal
        show={Boolean(lockedModule)}
        moduleLabel={STUDY_MODULES.find(m => m.id === lockedModule)?.label}
        theme={theme}
        onClose={() => setLockedModule(null)}
        onParentZone={() => { setLockedModule(null); navigate('parent') }}
      />

      {showTimer && (
        <SessionTimer
          hidePill={!classroomMode && ['home', 'library', 'story', 'shadow-discovery', 'float-discovery', 'mixing-lab', 'picnic', 'basket', 'snacks', 'parent'].includes(screen)}
          key={sessionTimerKey}
          sessionMinutes={progress.sessionMinutes || 30}
          profileName={profileName}
          theme={theme}
          onTimeUp={() => { setScreen('home'); setSessionLocked(true) }}
        />
      )}

      <AnimatePresence>
        {sessionLocked && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 p-6"
            role="dialog" aria-modal="true" aria-labelledby="bloom-session-break-title"
          >
            <motion.div
              initial={{ scale: 0.8, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="bg-white rounded-3xl p-8 mx-2 text-center shadow-2xl max-w-xs w-full"
            >
              <div className="text-6xl mb-3">⏸️</div>
              <h2 id="bloom-session-break-title" ref={sessionLockHeadingRef} tabIndex={-1} className="font-bubble text-2xl mb-1" style={{ color: theme.primary }}>
                Break Time!
              </h2>
              <p className="font-round text-sm mb-5 opacity-70 text-gray-600">
                Session time is up for {profileName || 'this learner'}. Parents can unlock to continue.
              </p>
              <div className="flex gap-2 justify-center mb-3">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-3 h-3 rounded-full border-2"
                    style={{ background: lockPinInput.length >= i ? theme.primary : 'transparent', borderColor: theme.primary }} />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k, i) => (
                  <motion.button key={i} whileTap={{ scale: 0.88 }}
                    disabled={k === ''}
                    aria-hidden={k === '' ? true : undefined}
                    aria-label={k === '⌫' ? 'Delete last PIN digit' : undefined}
                    onClick={() => {
                      if (k === '') return
                      if (k === '⌫') { setLockPinInput(p => p.slice(0, -1)); setLockPinError(false); return }
                      setLockPinError(false)
                      setLockPinInput(prev => {
                        const next = (prev + k).slice(0, 4)
                        if (next.length === 4) {
                          defer(async () => {
                            const valid = verifyParentPin
                              ? await verifyParentPin(next)
                              : next === String(parentPin || '')
                            if (valid) {
                              setSessionLocked(false)
                              setSessionTimerKey(n => n + 1)
                            } else {
                              setLockPinError(true)
                            }
                          }, 0)
                          return ''
                        }
                        return next
                      })
                    }}
                    className="py-3 rounded-2xl font-bubble text-lg"
                    style={{ background: k === '' ? 'transparent' : theme.primary + '22', color: theme.primary, border: k === '' ? 'none' : `1.5px solid ${theme.primary}44` }}
                  >
                    {k}
                  </motion.button>
                ))}
              </div>
              {lockPinError && (
                <p className="font-round text-xs text-red-500">Wrong PIN. Try again.</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


    </div>
  )
}

// ── Classroom PIN gate — blocks student-switching without teacher PIN ─────────
function ClassroomPinModal({ show, pinInput, pinError, onDigit, onClose }) {
  if (!show) return null
  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/75 p-6">
      <motion.div
        initial={{ scale: 0.85, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        className="bg-white rounded-3xl p-8 text-center max-w-xs w-full shadow-2xl"
      >
        <div className="text-5xl mb-3">🔐</div>
        <h2 className="font-bubble text-xl text-gray-800 mb-1">Teacher PIN</h2>
        <p className="font-round text-sm text-gray-500 mb-5">Enter your PIN to switch students</p>
        <div className="flex gap-2 justify-center mb-3">
          {[1,2,3,4].map(i => (
            <div key={i} className="w-3 h-3 rounded-full border-2 border-indigo-400"
              style={{ background: pinInput.length >= i ? '#6366F1' : 'transparent' }} />
          ))}
        </div>
        {pinError && <p className="font-round text-xs text-red-500 mb-2">Wrong PIN. Try again.</p>}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k, i) => (
            <motion.button key={i} whileTap={{ scale: 0.88 }}
              onClick={() => onDigit(k)}
              className="py-3 rounded-2xl font-bubble text-lg"
              style={{
                background: k === '' ? 'transparent' : '#6366F120',
                color: '#6366F1',
                border: k === '' ? 'none' : '1.5px solid #6366F140',
              }}>
              {k}
            </motion.button>
          ))}
        </div>
        <button onClick={onClose} className="font-round text-xs text-gray-400">Cancel</button>
      </motion.div>
    </div>
  )
}

// ── Root — profile gate ────────────────────────────────────────────────────────
function loadStoredClassSession() {
  try {
    const session = JSON.parse(localStorage.getItem(CLASS_SESSION_KEY) || 'null')
    if (!session?.profile?.id || !session?.sessionToken) return null
    return session
  } catch {
    return null
  }
}

function ClassPupilExperience({ session, onExit }) {
  const profile = session.profile || {}
  const profileAgeGroup = profile.ageGroup || 'early'
  const sharedProps = {
    profileId: profile.id,
    profileName: profile.name || 'Superstar',
    profileAgeGroup,
    parentPin: '',
    onSwitchProfiles: onExit,
    onUpdateProfile: () => {},
    onLogout: onExit,
    guardianEmail: '',
    onUpdateGuardian: undefined,
    classroomMode: true,
    guardianId: `class-${session.classId || session.classCode || 'session'}`,
    schoolId: session.schoolId || '',
    classId: session.classId || '',
    className: session.className || '',
  }

  if (profileAgeGroup === 'junior') {
    return (
      <React.Suspense fallback={<LoadingSpinner />}>
        <KS2AppWithProfile key={profile.id} {...sharedProps} />
      </React.Suspense>
    )
  }

  if (profileAgeGroup === 'toddler') {
    return (
      <React.Suspense fallback={<LoadingSpinner />}>
        <ToddlerAppWithProfile key={profile.id} {...sharedProps} />
      </React.Suspense>
    )
  }

  return (
    <AppWithProfile
      key={profile.id}
      {...sharedProps}
      profiles={[profile]}
      onQuickSwitch={() => {}}
      ageGroup={profileAgeGroup}
    />
  )
}

export default function App() {
  const {
    guardian,
    isLoggedIn,
    initializing,
    authError,
    registerGuardian,
    registerTeacher,
    login,
    logout,
    startNewRegistration,
    sendPasswordReset,
    resetPin,
    updateAccountPassword,
    updateGuardian,
    verifyParentPin,
  } = useGuardian()
  const { profiles, activeId, activeProfile, createProfile, createProfileAndWait, createProfilesBulk, switchProfile, deleteProfile, updateProfile, resetProfiles } = useProfiles(isLoggedIn ? guardian?.ownerId : null)
  const [ageGroup, setAgeGroup] = useState(null)
  const [showProfiles, setShowProfiles] = useState(false)
  const [classroomAddMode, setClassroomAddMode] = useState(false)
  const [showLanding, setShowLanding] = useState(() => {
    const forceApp =
      window.location.search.includes('app=1') ||
      window.location.hash.includes('app') ||
      window.location.search.includes('teacher=1') ||
      window.location.pathname === '/teacher-invite' ||
      window.location.pathname === '/class' ||
      window.location.pathname === '/founder'
    let hasAccount = false
    try { hasAccount = Object.keys(localStorage).some(k =>
      k.startsWith('yaagvi_') ||
      k === 'eduapp_guardian_v1' ||
      k === 'eduapp_session_v1' ||
      k.startsWith('eduapp_profiles_v1') ||
      k.startsWith('eduapp_active_profile') ||
      k.startsWith('eduapp_progress_')
    ) } catch {}
    return !forceApp && !hasAccount
  })

  // ?teacher=1 URL param → go straight to teacher signup
  const [authEntryMode, setAuthEntryMode] = useState(() =>
    window.location.search.includes('teacher=1') ? 'teacher' : 'setup'
  )
  const routePath = window.location.pathname
  const [classPupilSession, setClassPupilSession] = useState(() =>
    window.location.pathname === '/class' ? loadStoredClassSession() : null
  )
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const searchParams = new URLSearchParams(window.location.search.replace(/^\?/, ''))
  const isPasswordResetRoute = routePath === '/reset-password'
  const isRecoveryLink =
    isPasswordResetRoute ||
    hashParams.get('type') === 'recovery' ||
    searchParams.get('type') === 'recovery'
  const resetLinkError =
    hashParams.get('error_description') ||
    searchParams.get('error_description') ||
    hashParams.get('error_code') ||
    searchParams.get('error_code') ||
    ''
  const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAIL || 'sanjuveed@gmail.com,sanju.veed@gmail.com').toLowerCase().split(',').map(e => e.trim())
  const isAdmin = ADMIN_EMAILS.includes(guardian?.email?.toLowerCase() || '')

  const [classroomPinGate, setClassroomPinGate]   = useState(false)
  const [classroomPinInput, setClassroomPinInput] = useState('')
  const [classroomPinError, setClassroomPinError] = useState(false)
  const classroomPinActionRef = useRef(null)
  const classroomClearRef     = useRef(null)
  const classroomSuccessRef   = useRef(null)

  useEffect(() => () => {
    clearTimeout(classroomClearRef.current)
    clearTimeout(classroomSuccessRef.current)
  }, [])

  const handleClassroomPinDigit = (k) => {
    if (!k) return
    if (k === '⌫') { setClassroomPinInput(p => p.slice(0, -1)); setClassroomPinError(false); return }
    setClassroomPinError(false)
    setClassroomPinInput(prev => {
      const next = (prev + k).slice(0, 4)
      if (next.length === 4) {
        if (next === String(guardian?.pin || '')) {
          clearTimeout(classroomSuccessRef.current)
          classroomSuccessRef.current = window.setTimeout(() => {
            setClassroomPinGate(false)
            classroomPinActionRef.current?.()
            classroomPinActionRef.current = null
          }, 0)
          return ''
        }
        setClassroomPinError(true)
        clearTimeout(classroomClearRef.current)
        classroomClearRef.current = window.setTimeout(() => setClassroomPinInput(''), 600)
      }
      return next
    })
  }

  const handleClassroomPinClose = () => {
    clearTimeout(classroomClearRef.current)
    clearTimeout(classroomSuccessRef.current)
    setClassroomPinGate(false)
    setClassroomPinInput('')
    setClassroomPinError(false)
    classroomPinActionRef.current = null
  }

  const [isOnline, setIsOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setIsOnline(true)
    const off = () => setIsOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  useEffect(() => {
    if (activeId && !ageGroup && activeProfile?.ageGroup) {
      setAgeGroup(activeProfile.ageGroup)
      setShowProfiles(false)
    } else if (activeId && !ageGroup) {
      setShowProfiles(false)
    }
  }, [activeId, ageGroup, activeProfile])

  const handleLogout = useCallback(async () => {
    setAgeGroup(null)
    setShowProfiles(false)
    switchProfile(null)
    await logout()
  }, [logout, switchProfile])

  const handleStartRegistration = useCallback(async () => {
    setAgeGroup(null)
    setShowProfiles(false)
    setAuthEntryMode('setup')
    switchProfile(null)
    resetProfiles()
    await startNewRegistration()
  }, [resetProfiles, startNewRegistration, switchProfile])

  if (routePath === '/class') {
    const handleClassSessionStart = (session) => {
      setClassPupilSession(session)
    }
    const handleClassSessionExit = () => {
      try { localStorage.removeItem(CLASS_SESSION_KEY) } catch {}
      setClassPupilSession(null)
    }
    if (classPupilSession?.profile?.id) {
      return (
        <>
          <SyncStatusBanner />
          <ClassPupilExperience session={classPupilSession} onExit={handleClassSessionExit} />
        </>
      )
    }
    return (
      <>
        <SyncStatusBanner />
        <ClassLogin onStart={handleClassSessionStart} />
      </>
    )
  }

  if (window.location.pathname === '/privacy') {
    return <PrivacyPolicy />
  }
  if (window.location.pathname === '/schools') {
    return <SchoolsPage />
  }
  if (window.location.pathname === '/curriculum-map') {
    return <CurriculumMap />
  }
  if (window.location.pathname === '/pilot') {
    return <PilotPage hasAccount={Boolean(guardian && isLoggedIn)} />
  }

  // Teacher invite link — /teacher-invite?token=xxx
  const teacherInviteToken =
    window.location.pathname === '/teacher-invite'
      ? new URLSearchParams(window.location.search).get('token') || ''
      : ''
  if (teacherInviteToken && !guardian) {
    const handleTeacherInviteComplete = async (payload) => {
      await registerTeacher(payload)
      setShowLanding(false)
      if (false && payload.childAgeGroup === undefined) {
        const id = createProfile(payload.className || 'Class', 0, payload.classAgeGroup || 'early', '🏫', 30)
        if (id) updateProfile(id, { emoji: '🏫' })
      }
    }
    return (
      <>
        <SyncStatusBanner />
        <TeacherSetup
          inviteToken={teacherInviteToken}
          onComplete={handleTeacherInviteComplete}
          onBack={() => window.location.href = '/'}
        />
      </>
    )
  }

  if (isRecoveryLink) {
    return <PasswordReset onUpdatePassword={updateAccountPassword} resetLinkError={resetLinkError} />
  }

  const handleSelectAgeGroup = (group) => {
    setAgeGroup(group)
    setShowProfiles(true)
  }

  const handleSelectProfile = (id) => {
    switchProfile(id)
    setShowProfiles(false)
  }

  const handleBackToLanding = () => {
    setAgeGroup(null)
    setShowProfiles(false)
    setClassroomAddMode(false)
    switchProfile(null)
  }

  const handleCreateNew = (name, colorIdx, emoji, group = ageGroup || 'early') => {
    const maxPerGroup = guardian?.classroomMode ? 30 : 2
    const duplicate = profiles.some(profile =>
      (profile.ageGroup || 'early') === group &&
      profile.name.trim().toLowerCase() === String(name || '').trim().toLowerCase()
    )
    if (duplicate) return null
    const id = createProfile(name, colorIdx, group, emoji, maxPerGroup)
    if (!id) return null
    updateProfile(id, { emoji })
    return id
  }

  // Not registered yet → show registration
  const handleGuardianComplete = async (payload) => {
    const nextGuardian = await registerGuardian(payload)
    if (payload?.childName && payload?.childAgeGroup) {
      const starterEmoji = {
        toddler: '🧸',
        early: '🌟',
        junior: '🚀',
      }[payload.childAgeGroup] || '🌟'
      const id = await createProfileAndWait(payload.childName, 0, payload.childAgeGroup, starterEmoji)
      if (id) {
        setAgeGroup(payload.childAgeGroup)
        switchProfile(id)
        trackEvent('onboarding_child_profile_saved', {
          age_group: payload.childAgeGroup,
          source: 'guardian_registration',
        })
      }
    }
    return nextGuardian
  }

  if (showLanding) {
    return (
      <LandingPage
        onGetStarted={() => { setShowLanding(false); setAuthEntryMode('setup') }}
        onSignIn={() => { setShowLanding(false); setAuthEntryMode('login') }}
        onTeacherSetup={() => { setShowLanding(false); setAuthEntryMode('teacher') }}
      />
    )
  }

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: '#f8f6ee', color: '#285541' }} role="status" aria-live="polite">
        <div className="text-center p-6"><p className="font-bubble text-2xl">Opening Bloom…</p><p className="mt-3">Checking your saved sign-in. This should take a few seconds.</p></div>
      </div>
    )
  }

  if (!guardian) {
    if (authEntryMode === 'login') {
      return (
        <>
          <SyncStatusBanner />
          <GuardianLogin
            onLogin={login}
            authError={authError}
            onForgot={sendPasswordReset}
            onResetPin={resetPin}
            onRegister={handleStartRegistration}
          />
        </>
      )
    }

    if (authEntryMode === 'teacher') {
      const handleTeacherComplete = async (payload) => {
        const schoolName = payload.schoolName || payload.schoolName2 || ''
        await registerTeacher({ ...payload, schoolName })
      }
      return (
        <>
          <SyncStatusBanner />
          <TeacherSetup
            onComplete={handleTeacherComplete}
            onBack={() => setAuthEntryMode('setup')}
            onLogin={() => setAuthEntryMode('login')}
          />
        </>
      )
    }

    return (
      <>
        <SyncStatusBanner />
        <GuardianSetup
          onComplete={handleGuardianComplete}
          authError={authError}
          onLogin={() => setAuthEntryMode('login')}
          onTeacherSetup={() => setAuthEntryMode('teacher')}
        />
      </>
    )
  }

  // Registered but not logged in → show login
  if (!isLoggedIn) {
    return (
      <>
        <SyncStatusBanner />
        <GuardianLogin
          guardianName={guardian.guardianName}
          guardianEmail={guardian.email}
          onLogin={login}
          authError={authError}
          onForgot={sendPasswordReset}
          onResetPin={resetPin}
          onRegister={handleStartRegistration}
        />
      </>
    )
  }

  if (routePath === '/founder') {
    if (!isAdmin) {
      return (
        <main className="grid min-h-screen place-items-center bg-slate-100 p-5">
          <section className="w-full max-w-md border border-slate-200 bg-white p-6 text-center shadow-sm">
            <h1 className="font-bubble text-2xl text-slate-950">Founder access required</h1>
            <p className="mt-2 font-round text-sm font-bold text-slate-600">This private dashboard is available only to an approved founder account.</p>
            <a href="/?app=1" className="mt-5 inline-grid min-h-11 place-items-center bg-slate-900 px-4 font-round text-sm font-black text-white">Return to Bloom Juniors</a>
          </section>
        </main>
      )
    }
    return (
      <React.Suspense fallback={<LoadingSpinner />}>
        <FounderDashboard
          onBack={() => { window.location.href = '/?app=1' }}
          onLogout={handleLogout}
        />
      </React.Suspense>
    )
  }

  if (needsReturnProfileChoice(profiles, activeId, guardian?.classroomMode)) {
    return <ReturnProfileChoice profiles={profiles} request={getReturnLinkRequest()} classroomMode={guardian?.classroomMode}
      onChoose={id => {
        const profile = profiles.find(item => item.id === id)
        if (!profile) return
        bindReturnDeepLinkProfile(id)
        setAgeGroup(profile.ageGroup || 'early')
        handleSelectProfile(id)
      }}
      onCancel={() => {
        clearReturnDeepLink()
        if (guardian?.classroomMode) window.location.reload()
        else handleBackToLanding()
      }} onLogout={handleLogout} />
  }

  // Classroom mode: show full class roster instead of age-group picker
  if (guardian?.classroomMode && !activeId && !showProfiles) {
    const handleClassroomSelectStudent = (id) => {
      const profile = profiles.find(p => p.id === id)
      if (profile) {
        setAgeGroup(profile.ageGroup || 'early')
        switchProfile(id)
      }
    }
    const handleClassroomAddStudent = () => {
      const defaultGroup = profiles[0]?.ageGroup || 'early'
      setAgeGroup(defaultGroup)
      setClassroomAddMode(true)
      setShowProfiles(true)
    }
    const handleClassroomBulkAdd = (entries) => {
      const defaultGroup = profiles[0]?.ageGroup || 'early'
      return createProfilesBulk(entries, defaultGroup, 30)
    }
    return (
      <>
        <SyncStatusBanner />
        <ClassroomDashboard
          profiles={profiles}
          guardian={guardian}
          onSelectStudent={handleClassroomSelectStudent}
          onAddStudent={handleClassroomAddStudent}
          onBulkAddStudents={handleClassroomBulkAdd}
          onUpdateGuardian={updateGuardian}
          onBack={() => updateGuardian({ classroomMode: false })}
          onLogout={handleLogout}
        />
      </>
    )
  }

  // Step 1: pick age group
  if (!ageGroup) {
    return (
      <>
        <SyncStatusBanner />
        <AgeGroupLanding
          onSelect={handleSelectAgeGroup}
          onLogout={handleLogout}
          profiles={profiles}
          adminMode={isAdmin}
          classroomMode={guardian?.classroomMode || false}
          onUpdateGuardian={isAdmin ? updateGuardian : undefined}
        />
      </>
    )
  }

  // Step 2: pick/create profile filtered to this age group
  if (showProfiles || !activeId) {
    const groupProfiles = profiles.filter(p => (p.ageGroup || 'early') === ageGroup)
    return (
      <>
        <SyncStatusBanner />
        <ProfileSelector
          profiles={groupProfiles}
          allProfilesCount={profiles.length}
          ageGroup={ageGroup}
          onSelect={handleSelectProfile}
          onCreateNew={handleCreateNew}
          onDelete={deleteProfile}
          onBack={handleBackToLanding}
          onLogout={handleLogout}
          autoCreate={classroomAddMode}
          maxProfiles={guardian?.classroomMode ? 30 : 2}
          classroomMode={!!guardian?.classroomMode}
        />
      </>
    )
  }

  // Step 3: fork to the right experience based on the active profile's age group
  const profileAgeGroup = activeProfile?.ageGroup || 'early'
  const handleSwitchProfiles = () => {
    if (guardian?.classroomMode) {
      classroomPinActionRef.current = () => {
        setShowProfiles(true)
        setAgeGroup(profileAgeGroup)
      }
      setClassroomPinInput('')
      setClassroomPinError(false)
      setClassroomPinGate(true)
    } else {
      setShowProfiles(true)
      setAgeGroup(profileAgeGroup)
    }
  }

  const classroomPinModal = (
    <ClassroomPinModal
      show={classroomPinGate}
      pinInput={classroomPinInput}
      pinError={classroomPinError}
      onDigit={handleClassroomPinDigit}
      onClose={handleClassroomPinClose}
    />
  )

  if (profileAgeGroup === 'junior') {
    return (
      <>
        <React.Suspense fallback={<LoadingSpinner />}>
          <KS2AppWithProfile
            key={activeId}
            profileId={activeId}
            profileName={activeProfile?.name || 'Superstar'}
            profileAgeGroup={profileAgeGroup}
            parentPin={guardian.pin || (guardian.hasParentPin ? 'cloud' : '')}
            verifyParentPin={verifyParentPin}
            onSwitchProfiles={handleSwitchProfiles}
            onUpdateProfile={(patch) => updateProfile(activeId, patch)}
            onLogout={handleLogout}
            guardianEmail={guardian.email || ''}
            onUpdateGuardian={isAdmin ? updateGuardian : undefined}
            classroomMode={guardian?.classroomMode || false}
            guardianId={guardian?.id || guardian?.email || ''}
            schoolId={guardian?.schoolId || ''}
            classId={guardian?.classId || ''}
            className={guardian?.className || ''}
          />
        </React.Suspense>
        {classroomPinModal}
      </>
    )
  }

  if (profileAgeGroup === 'toddler') {
    return (
      <>
        <React.Suspense fallback={<LoadingSpinner />}>
          <ToddlerAppWithProfile
            key={activeId}
            profileId={activeId}
            profileName={activeProfile?.name || 'Superstar'}
            profileAgeGroup={profileAgeGroup}
            parentPin={guardian.pin || (guardian.hasParentPin ? 'cloud' : '')}
            verifyParentPin={verifyParentPin}
            onSwitchProfiles={handleSwitchProfiles}
            onUpdateProfile={(patch) => updateProfile(activeId, patch)}
            onLogout={handleLogout}
            guardianEmail={guardian.email || ''}
            onUpdateGuardian={isAdmin ? updateGuardian : undefined}
            classroomMode={guardian?.classroomMode || false}
            guardianId={guardian?.id || guardian?.email || ''}
            schoolId={guardian?.schoolId || ''}
            classId={guardian?.classId || ''}
            className={guardian?.className || ''}
          />
        </React.Suspense>
        {classroomPinModal}
      </>
    )
  }

  // Default: existing FS2 (4–6) app — completely untouched
  return (
    <>
      <AppWithProfile
        key={activeId}
        profileId={activeId}
        profileName={activeProfile?.name || 'Superstar'}
        profileAgeGroup={profileAgeGroup}
        parentPin={guardian.pin || (guardian.hasParentPin ? 'cloud' : '')}
        verifyParentPin={verifyParentPin}
        onSwitchProfiles={handleSwitchProfiles}
        onQuickSwitch={handleSelectProfile}
        onUpdateProfile={(patch) => updateProfile(activeId, patch)}
        profiles={profiles}
        onLogout={handleLogout}
        guardianEmail={guardian.email || ''}
        onUpdateGuardian={isAdmin ? updateGuardian : undefined}
        classroomMode={guardian?.classroomMode || false}
        ageGroup={profileAgeGroup}
        guardianId={guardian?.id || guardian?.email || ''}
        schoolId={guardian?.schoolId || ''}
        classId={guardian?.classId || ''}
        className={guardian?.className || ''}
      />
      {classroomPinModal}
    </>
  )
}
