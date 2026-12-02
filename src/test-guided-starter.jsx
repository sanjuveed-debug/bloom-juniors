import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import AdventureModuleFrame from './components/AdventureModuleFrame.jsx'
import ActivityReady from './components/ActivityReady.jsx'
import { useFirstSessionFunnel } from './hooks/useFirstSessionFunnel.js'
import SoundPop from './modules/SoundPop.jsx'
import NumberWorld from './modules/NumberWorld.jsx'
import { getGuidedStarterMission } from './utils/starterPath.js'
import './index.css'
const params = new URLSearchParams(location.search)
const moduleId = params.get('module') === 'math' ? 'math' : 'phonics'
const progress = { sessions: moduleId === 'math' ? [{module:'phonics', date: Date.now()}] : [] }
function Harness() {
  const [result, setResult] = useState(null)
  const [count, setCount] = useState(0)
  const props = {
    avatar:'rumi', profileName:'Explorer', progress,
    starterMission: getGuidedStarterMission(progress, moduleId, params.get('regular') ? 'choice' : 'starter-path'),
    onBack: () => { location.href = '/test-adventure-home.html' },
    onAddStars: (module, stars, data) => { setCount(c => c + 1); setResult({module, stars, ...data}) },
  }
  return <><output data-testid="completion" data-count={count}>{result ? JSON.stringify(result) : ''}</output>{moduleId === 'math' ? <NumberWorld {...props}/> : <SoundPop {...props}/>}</>
}
const LazySound = React.lazy(() => import('./modules/SoundPop.jsx'))
function ActivationHarness() {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState({ sessions: [], childInterest: {active: {source:'first-mission'}} })
  const { activityStarted } = useFirstSessionFunnel({ ageGroup: 'early', progress: state, ready: true, update: setState })
  return <><button onClick={() => setOpen(true)}>Start first activity</button>
    <button onClick={() => setState(s => ({...s, totalStars: 1}))}>Refresh progress</button>
    <output data-testid="activation-count">{state.retentionTelemetry?.events?.filter(e => e.type === 'activation_activity_started').length || 0}</output>
    {open && <React.Suspense fallback={<p>Loading activity</p>}><ActivityReady moduleId="phonics" onReady={activityStarted}><AdventureModuleFrame moduleId="phonics" progress={state} onUpdateProgress={patch => setState(s => typeof patch === 'function' ? patch(s) : {...s,...patch})}>
      <LazySound avatar="rumi" progress={state} starterMission={{mode:'pop',rounds:5}} onAddStars={() => {}} onBack={() => setOpen(false)}/>
    </AdventureModuleFrame></ActivityReady></React.Suspense>}</>
}
createRoot(document.getElementById('root')).render(params.has('activation') ? <ActivationHarness/> : <Harness />)
