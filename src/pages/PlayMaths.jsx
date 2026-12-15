import { useEffect, useState } from 'react'
import MentalMath from '../components/MentalMath.jsx'
import GuestParentNext from '../components/GuestParentNext.jsx'
import useSampleFunnel from '../hooks/useSampleFunnel.js'

// Free, no-account sample of the Number World mental maths practice.
const KEY = 'bloom_guest_maths_v1'
function load() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY))
    return { started: Boolean(value?.started), complete: Boolean(value?.complete), plays: Math.max(0, Math.floor(Number(value?.plays) || 0)) }
  } catch { return { started: false, complete: false, plays: 0 } }
}

export default function PlayMaths() {
  const [progress, setProgress] = useState(load)
  const [saved, setSaved] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [finished, setFinished] = useState(false)
  useSampleFunnel('maths', progress.started, progress.complete)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(progress)); setSaved(true) } catch { setSaved(false) } }, [progress])

  return <div className="min-h-screen pb-10" style={{ background: 'linear-gradient(160deg,#fff1cf,white)' }}>
    <div style={{ padding: '8px 20px', textAlign: 'center', background: '#7a4a12', color: 'white', fontSize: 13 }}>FREE PRACTICE · NO ACCOUNT NEEDED</div>
    {!saved && <p role="status" className="p-3 text-center font-round">Your browser could not save. Keep this page open to continue.</p>}
    <div className="px-4 py-4"><a href="/learning#adventures" className="inline-flex min-h-12 items-center rounded-full bg-white px-5 font-round font-bold text-slate-800 shadow">← Adventures</a></div>
    <main>
      <MentalMath key={attempt} visit={progress.plays}
        onStart={() => setProgress(previous => previous.started ? previous : { ...previous, started: true })}
        onComplete={() => { setFinished(true); setProgress(previous => ({ started: true, complete: true, plays: (previous.plays || 0) + 1 })) }}/>
      {finished && <div className="mt-8 flex flex-wrap justify-center gap-3 px-5 font-round">
        <button className="bubble-btn px-6 py-3" style={{ background: '#b45309', minHeight: 48 }} onClick={() => { setFinished(false); setAttempt(attempt + 1); window.scrollTo(0, 0) }}>Play again</button>
        <a href="/play/shadow" className="inline-flex min-h-12 items-center rounded-full bg-white px-5 font-bold text-slate-800 shadow">Explore shadows →</a>
      </div>}
    </main>
    {progress.complete && <GuestParentNext sample="maths"/>}
  </div>
}
