import { offerAppUpdate } from './utils/appUpdate.js'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { registerSW } from 'virtual:pwa-register'
const App = React.lazy(() => import('./App.jsx'))
import ErrorBoundary from './components/ErrorBoundary.jsx'
import VoiceStatusToast from './components/VoiceStatusToast.jsx'
import { initErrorMonitor } from './utils/errorMonitor.js'
import './index.css'
import { LearningCompanionContext } from './components/LearningCompanionContext.jsx'

const BloomHome = React.lazy(() => import('./pages/BloomHome.jsx'))
const Families = React.lazy(() => import('./pages/Families.jsx'))
const familyPage = /^\/families\/?$/.test(location.pathname)
// Account callbacks, reminders and existing learning shortcuts still open App.
const entry = new URL(window.location.href)
const modulePicker = ['/', '/blog/bloom/', '/blog/bloom'].includes(entry.pathname) &&
  !entry.hash && !['app', 'teacher', 'target', 'profile', 'type', 'code', 'token', 'token_hash',
    'access_token', 'error', 'error_code', 'error_description', 'invite'].some(key => entry.searchParams.has(key))
const BloomStories = React.lazy(() => import('./pages/BloomStories.jsx'))
// The /blog/ prefix is excluded from the navigation fallback in older installations.
const bedtime = /^\/(?:blog\/)?stories\/?$/.test(window.location.pathname)
const PlayFloat = React.lazy(() => import('./pages/PlayFloat.jsx'))
const PlayOrbit = React.lazy(() => import('./pages/PlayOrbit.jsx'))
const guestOrbit = window.location.pathname.replace(/\/$/, '') === '/play/orbit'
const guestFloat = window.location.pathname.replace(/\/$/, '') === '/play/float'
const PlayShadow = React.lazy(() => import('./pages/PlayShadow.jsx'))
const guestShadow = window.location.pathname.replace(/\/$/, '') === '/play/shadow'
const PlayMix = React.lazy(() => import('./pages/PlayMix.jsx'))
const guestMix = window.location.pathname.replace(/\/$/, '') === '/play/mix'
const PlayMaths = React.lazy(() => import('./pages/PlayMaths.jsx'))
const guestMaths = window.location.pathname.replace(/\/$/, '') === '/play/maths'
const CheckPhonics = React.lazy(() => import('./pages/CheckPhonics.jsx'))
const guestPhonicsCheck = window.location.pathname.replace(/\/$/, '') === '/check/phonics'
const PlayPicnic = React.lazy(() => import('./pages/PlayPicnic.jsx'))
const guestPlay = window.location.pathname.replace(/\/$/, '') === '/play'
const PlayStory = React.lazy(() => import('./pages/PlayStory.jsx'))
const guestStory = window.location.pathname.replace(/\/$/, '') === '/play/story'

initErrorMonitor()

// Keep the current learning session intact. Waiting updates activate after all
// tabs using the old version close; do not reload a child's in-progress activity.
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() { offerAppUpdate(reload => updateSW(reload)) },
  onRegisterError(error) {
    console.error('Service worker registration failed', error)
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <LearningCompanionContext.Provider value="bumi">
      <ErrorBoundary>
      {familyPage ? <React.Suspense fallback={null}><Families /></React.Suspense> : <>
        <React.Suspense fallback={<p className="p-8 text-center" role="status">Getting Bloom ready...</p>}>
        {modulePicker ? <BloomHome /> : bedtime ? <BloomStories /> : guestOrbit ? <PlayOrbit /> : guestStory ? <React.Suspense fallback={<p className="p-8 text-center">Opening Bumi’s little theatre...</p>}><PlayStory /></React.Suspense> : guestPhonicsCheck ? <React.Suspense fallback={<p className="p-8 text-center">Getting the sounds ready...</p>}><CheckPhonics /></React.Suspense> : guestShadow ? <React.Suspense fallback={<p className="p-8 text-center">Getting the light theatre ready...</p>}><PlayShadow /></React.Suspense> : guestFloat ? <React.Suspense fallback={<p className="p-8 text-center">Getting the water lab ready...</p>}><PlayFloat /></React.Suspense> : guestMix ? <React.Suspense fallback={<p className="p-8 text-center">Getting the mixing lab ready...</p>}><PlayMix /></React.Suspense> : guestMaths ?<React.Suspense fallback={<p className="p-8 text-center">Getting the number dots ready...</p>}><PlayMaths /></React.Suspense> : guestPlay ? <React.Suspense fallback={<p className="p-8 text-center">Getting your picnic ready...</p>}><PlayPicnic /></React.Suspense> : <App />}
        </React.Suspense>
      </>}
      </ErrorBoundary>
      {!familyPage && <VoiceStatusToast />}
      </LearningCompanionContext.Provider>
    </MotionConfig>
  </React.StrictMode>,
)
