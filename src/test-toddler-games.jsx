import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import AdventureModuleFrame from './components/AdventureModuleFrame.jsx'
import ModuleArrival from './components/ModuleArrival.jsx'
import { ToddlerChoiceModule } from './toddler/ToddlerApp.jsx'
import { VoiceContext } from './contexts/VoiceContext.js'
import './index.css'

const params = new URLSearchParams(window.location.search)
const moduleId = params.get('module') || 'colours'
// ?played=N previews a later play: 0-2 recognition, 3-5 adds thinking questions, 6+ adds the third kind.
const played = Number(params.get('played') ?? 2)

function Harness() {
  const [arrival, setArrival] = useState(true)
  const [progress, setProgress] = useState({ totalStars: 18, [moduleId]: { played: 2, stars: 2 } })
  const finish = (correct, total) => {
    window.__toddlerGameResult = { moduleId, correct, total }
    // The real app raises this after saving; the fixture raises it so the finish screen can be reviewed.
    if (params.get('finish') === '1') window.dispatchEvent(new CustomEvent('bloom:game-complete', { detail: { module: moduleId, stars: correct, correct, total, eventId: 'fixture' } }))
    setProgress(current => ({ ...current, [moduleId]: { ...current[moduleId], played: 3, stars: correct }, reviewResult: { correct, total } }))
  }
  return (
    <VoiceContext.Provider value="en-US-AnaNeural">
      <AdventureModuleFrame moduleId={moduleId} ageGroup="toddler" progress={progress} onUpdateProgress={setProgress} onMap={() => { window.__toddlerWent = 'map' }} next={{ label: 'Next Game', icon: '⭐', onGo: () => { window.__toddlerWent = 'next' } }}>
        <ToddlerChoiceModule moduleId={moduleId} played={played} onBack={() => {}} onDone={finish} />
      </AdventureModuleFrame>
      {arrival && <ModuleArrival moduleId={moduleId} profileName="Yaagvi" ageGroup="toddler" onStart={() => setArrival(false)} onBack={() => {}} />}
      <aside aria-label="Local review result" style={{ background: '#fff', color: '#111', padding: 16 }}>
        <strong>Local component fixture — no production profile</strong>
        <p>Module: {moduleId}. Callback received: {progress[moduleId]?.played === 3 ? 'yes' : 'no'}.</p>
        {progress[moduleId]?.played === 3 && <p>Callback score: {progress[moduleId].stars}{progress.reviewResult ? ` / ${progress.reviewResult.total}` : ''}.</p>}
      </aside>
    </VoiceContext.Provider>
  )
}

createRoot(document.getElementById('root')).render(<Harness />)
