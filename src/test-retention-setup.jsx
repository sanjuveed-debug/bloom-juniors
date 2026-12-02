import React, { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import RetentionSetup from './components/RetentionSetup.jsx'
import { applyStoryAdventure } from './utils/storyAdventure.js'
import './index.css'

function Harness() {
  const params = new URLSearchParams(window.location.search)
  const classroomMode = params.get('classroom') === '1'
  const completed = params.get('completed') !== '0'
  const [active, setActive] = useState(true)
  const checks = useRef(0)
  const [progress, setProgress] = useState(() => {
    if (params.get('story') === '1') {
      let value = applyStoryAdventure({}, { type: 'START', mode: 'watch' }, 100)
      if (completed) for (let i = 0; i < 8; i++) value = applyStoryAdventure(value, { type: 'NEXT' }, 101 + i)
      return value
    }
    return completed ? {
    sessions: [{ module: 'phonics', stars: 3, date: Date.now() }],
    } : {}
  })
  return (
    <>
      <main className="min-h-screen bg-orange-50 p-6">
        <h1 className="font-bubble text-2xl text-orange-950">Dashboard behind setup</h1>
        <button className="fixed left-1 top-1 z-[600] bg-white" onClick={() => setActive(value => !value)}>Review: {active ? 'Leave home' : 'Return home'}</button>
      </main>
      <RetentionSetup
        active={active}
        profileId="retention-setup-uat"
        profileName="Ava"
        profileAgeGroup="early"
        guardianEmail="parent@example.com"
        parentPin="2468"
        verifyParentPin={async value => {
          if (params.get('pinFailure') === '1' && checks.current++ === 0) throw Error('Synthetic unavailable PIN check')
          return value === '2468'
        }}
        progress={progress}
        onUpdateProgress={patch => setProgress(current => ({ ...current, ...patch }))}
        classroomMode={classroomMode}
      />
      <output data-testid="reminder-state">{JSON.stringify(progress.returnReminder || {})}</output>
      <output data-testid="progress-state">{JSON.stringify(progress)}</output>
    </>
  )
}

createRoot(document.getElementById('root')).render(<Harness />)
