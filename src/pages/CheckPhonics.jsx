import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSpeech } from '../hooks/useSpeech.js'
import useSampleFunnel from '../hooks/useSampleFunnel.js'
import { trackEvent } from '../utils/analytics.js'
import { ShareWithParent } from '../components/GuestParentNext.jsx'
import BumiCharacter from '../components/BumiCharacter.jsx'
import './check-phonics.css'
import { seededShuffle } from '../utils/seededRandom.js'
import {
  PHONICS_SOUNDS, answerPhonicsCheck, choicesFor, currentItem, finishPhonicsCheck,
  newPhonicsCheck, phonemeSsml, phonicsSummary, restorePhonicsCheck,
} from '../utils/phonicsCheck.js'

// Free phonics check for FS2 and Year 1 (see src/utils/phonicsCheck.js).
// No account; the result stays in this browser.
const KEY = 'bloom_guest_phonics_check_v1'
const brand = { background: '#285541' }
const letterFont = { fontFamily: "'Andika', 'Comic Sans MS', 'Nunito', sans-serif" }
// Letters unlock a moment after each sound starts, so a child cannot answer a
// sound before hearing it; after a tap the choice is shown, then the next sound comes.
const LISTEN_MS = 1100
const FIRST_LISTEN_MS = 3800
const ACK_MS = 650

function load() {
  try { return restorePhonicsCheck(JSON.parse(localStorage.getItem(KEY))) } catch { return newPhonicsCheck() }
}

function SoundTile({ soundKey, mark }) {
  // One short label line, so four tiles fit across a 320–390 px phone.
  return <li className={`flex flex-col items-center rounded-2xl border-2 px-1 py-2 ${mark === 'known' ? 'border-emerald-600 bg-emerald-50' : 'border-amber-500 bg-amber-50'}`}>
    <span className="text-2xl font-bold text-slate-800" style={letterFont}>{soundKey}</span>
    <span className={`whitespace-nowrap text-[11px] font-bold ${mark === 'known' ? 'text-emerald-800' : 'text-amber-800'}`}>{mark === 'known' ? '✓ knew it' : 'practise'}</span>
  </li>
}

// A short game on the sounds to practise, with feedback this time.
function Practice({ keys, speak, onDone }) {
  // Fixed for the whole practice: the parent re-renders often, so the order must not depend on render.
  const [rounds] = useState(() => seededShuffle([...keys, ...keys], Date.now() % 100000))
  const [step, setStep] = useState(0)
  const [result, setResult] = useState(null)
  const key = rounds[step]
  const choices = useMemo(() => choicesFor(key, step * 37 + 5), [key, step])
  const sound = PHONICS_SOUNDS[key]
  const play = () => speak(key, { voice: 'gb', mood: 'phonics', ssmlInner: phonemeSsml(key) })
  useEffect(() => { if (key) play() // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])
  if (!key) return null
  const pick = value => {
    if (value === key) { setResult('right'); speak(`Yes! ${key}, as in ${sound.word}.`, { voice: 'gb', ssmlInner: `Yes!<break time="150ms"/>${phonemeSsml(key)}<break time="150ms"/>as in ${sound.word}.` }) }
    else { setResult('again'); play() }
  }
  const next = () => { setResult(null); if (step + 1 < rounds.length) setStep(step + 1); else onDone() }
  return <section className="pc-stage" style={{ minHeight: 'auto' }} aria-label="Practise the sounds">
    <p className="pc-group">Practice · {step + 1} of {rounds.length}</p>
    <button className="pc-speaker" onClick={play} aria-label="Hear the sound">🔊</button>
    <div className="pc-cards">{choices.map((choice, i) => <button key={choice} disabled={result === 'right'} onClick={() => pick(choice)} className={`pc-card pc-letter c${i} ${result === 'right' && choice !== key ? 'dim' : ''} ${result === 'right' && choice === key ? 'picked' : ''}`}>{choice}</button>)}</div>
    {result === 'right' && <div role="status" className="mt-5"><p className="text-5xl" aria-hidden="true">{sound.picture}</p><p className="mt-2 text-xl font-bold text-slate-800">{key}, as in {sound.word}!</p><button className="bubble-btn mt-4 px-6 py-3" style={{ ...brand, minHeight: 48 }} onClick={next}>{step + 1 < rounds.length ? 'Next sound' : 'Finish practice'}</button></div>}
    {result === 'again' && <p role="status" className="mt-4 text-slate-700">Listen again, then have another go.</p>}
  </section>
}

export default function CheckPhonics() {
  const [state, setState] = useState(load)
  const [started, setStarted] = useState(() => state.startedAt > 0 && !state.done)
  const [mode, setMode] = useState('check')
  // Which sound the letters are unlocked for; a new sound is locked from its first render.
  const [readyFor, setReadyFor] = useState('')
  const [tapped, setTapped] = useState(undefined)
  const firstSound = useRef(true)
  const [saved, setSaved] = useState(true)
  const { speak, stopSpeaking, speaking } = useSpeech()
  const item = currentItem(state)
  const ready = Boolean(item) && readyFor === `${state.group}:${state.index}`
  const summary = phonicsSummary(state)
  const reported = useRef(state.done)
  useSampleFunnel('phonics-check', state.startedAt > 0, state.done)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); setSaved(true) } catch { setSaved(false) } }, [state])
  useEffect(() => {
    if (!state.done || reported.current) return
    reported.current = true
    trackEvent('phonics_check_result', { checked: summary.checked.length, known: summary.known.length, groups: summary.groups.length })
  }, [state.done, summary])

  const playSound = key => speak(key, { voice: 'gb', mood: 'phonics', ssmlInner: phonemeSsml(key) })
  // The first sound comes with a spoken instruction for children who cannot read yet.
  const playWithInstruction = key => speak(`Listen to the sound, then tap the letters that make it. ${key}`, { voice: 'gb', mood: 'phonics', ssmlInner: `Listen to the sound.<break time="250ms"/>Then tap the letters that make it.<break time="600ms"/>${phonemeSsml(key)}` })
  useEffect(() => {
    if (!started || !item) return
    const first = firstSound.current
    firstSound.current = false
    if (first) playWithInstruction(item.key); else playSound(item.key)
    const id = `${state.group}:${state.index}`
    const timer = setTimeout(() => setReadyFor(id), first ? FIRST_LISTEN_MS : LISTEN_MS)
    return () => clearTimeout(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, item?.key, item?.group?.id])

  // One answer per sound: taps during the pause or a second tap are ignored.
  const answer = useCallback(value => {
    if (!ready || tapped !== undefined) return
    stopSpeaking()
    setTapped(value)
    setTimeout(() => { setTapped(undefined); setState(previous => answerPhonicsCheck(previous, value)) }, ACK_MS)
  }, [ready, tapped, stopSpeaking])
  const restart = () => { stopSpeaking(); reported.current = false; setState(newPhonicsCheck()); firstSound.current = true; setStarted(false); setMode('check'); window.scrollTo(0, 0) }

  const bumiState = tapped !== undefined ? 'nod' : ready ? 'point' : 'wonder'
  const bubble = tapped !== undefined ? 'Got it!' : ready ? 'Which letters make that sound?' : 'Listen carefully…'
  return <div className="pc-page">
    <div className="pc-bar print:hidden">FREE PHONICS CHECK · FS2 AND YEAR 1 · NO ACCOUNT NEEDED</div>
    {!saved && <p role="status" className="p-3 text-center">Your browser could not save. Keep this page open to finish.</p>}
    <main className="mx-auto max-w-xl px-4 py-4">
      {!state.done && !started && <section className="pc-intro">
        <div className="pc-intro-bumi"><BumiCharacter size={150} state="wave"/></div>
        <p className="text-xs font-black tracking-widest text-emerald-800">FOR THE GROWN-UP · ABOUT 5 MINUTES</p>
        <h1 className="font-bubble mt-2 text-3xl leading-tight">Which letter sounds does your child know?</h1>
        <p className="mt-2 text-slate-600">A quick, friendly check for FS2 and Year 1. Your child hears a sound and taps the letters that make it.</p>
        <ol className="pc-steps">
          <li className="pc-step"><b className="pc-icon" aria-hidden="true">🔊</b><span>Sit beside your child with the sound turned up.</span></li>
          <li className="pc-step"><b className="pc-icon" aria-hidden="true">👆</b><span>Let them answer on their own. <strong>“Not sure” is a good answer</strong>: it keeps the result accurate.</span></li>
          <li className="pc-step"><b className="pc-icon" aria-hidden="true">📋</b><span>See the sounds they know, the ones to practise this week, and a short game for those.</span></li>
        </ol>
        <button className="pc-start" onClick={() => { setStarted(true); setState(previous => ({ ...previous, startedAt: previous.startedAt || Date.now() })) }}>Start the check</button>
        <p className="mt-3 text-center text-sm text-slate-500">No sign-up. The result stays on this device. It is a quick check, not a school assessment.</p>
      </section>}

      {!state.done && started && item && <section className="pc-stage" style={{ padding: 0 }} aria-label="Phonics check">
        <div className="pc-dots" aria-hidden="true">{Array.from({ length: item.of }, (_, i) => <span key={i} className={`pc-dot ${i < item.number - 1 ? 'done' : i === item.number - 1 ? 'now' : ''}`}/>)}</div>
        <p className="pc-group">{item.group.title} · {item.number} of {item.of}</p>
        <h1 className="sr-only">Listen. Which letters make this sound?</h1>
        <div className="pc-host">
          <div className="pc-bumi"><BumiCharacter size={140} state={bumiState} reactionKey={state.group * 100 + state.index + (tapped !== undefined ? 50 : 0)} talking={speaking}/></div>
          <p className="pc-bubble" aria-hidden="true">{bubble}</p>
        </div>
        <button className={`pc-speaker ${speaking ? 'playing' : ''}`} onClick={() => playSound(item.key)} aria-label="Hear the sound again">🔊</button>
        <p className="pc-speaker-label" aria-hidden="true">{speaking ? 'Listening…' : 'Tap to hear it again'}</p>
        <div className="pc-cards" role="group" aria-label="Choose the letters">
          {item.choices.map((choice, i) => <button key={`${item.key}-${choice}`} onClick={() => answer(choice)} aria-disabled={!ready || tapped !== undefined} className={`pc-card pc-letter c${i} ${!ready ? 'locked' : tapped === undefined ? 'ready' : ''} ${tapped === choice ? 'picked' : ''} ${tapped !== undefined && tapped !== choice ? 'dim' : ''}`}>{choice}{tapped === choice && <><span className="pc-spark" style={{ left: -6, top: -10 }} aria-hidden="true">✨</span><span className="pc-spark" style={{ right: -8, top: 6, animationDelay: '.08s' }} aria-hidden="true">⭐</span><span className="pc-spark" style={{ left: 10, bottom: -12, animationDelay: '.15s' }} aria-hidden="true">✨</span></>}</button>)}
        </div>
        <button className={`pc-notsure ${tapped === null ? 'picked' : ''} ${!ready ? 'locked' : ''}`} aria-disabled={!ready || tapped !== undefined} onClick={() => answer(null)}>🤔 Not sure</button>
        <p className="pc-status" role="status">{tapped !== undefined ? '👍 Thank you!' : ready ? '' : 'Listen…'}</p>
        <p className="pc-grownup">Grown-up: <button onClick={() => { stopSpeaking(); setState(previous => finishPhonicsCheck(previous)) }}>finish here and see the result</button></p>
      </section>}

      {state.done && mode === 'practice' && <Practice keys={summary.focus} speak={speak} onDone={() => { setMode('practised'); window.scrollTo(0, 0) }}/>}

      {state.done && mode !== 'practice' && <section aria-labelledby="phonics-result-title">
        <div className="rounded-3xl bg-white p-6 shadow-md">
          <div className="print:hidden" style={{ width: 120, height: 120, margin: '-8px auto 4px' }}><BumiCharacter size={120} state="celebrate" autoIdle={2000}/></div>
          <p className="text-xs font-black tracking-widest text-emerald-800">YOUR CHILD’S RESULT · {new Date(state.finishedAt || Date.now()).toLocaleDateString()}</p>
          <h1 id="phonics-result-title" className="font-bubble mt-2 text-3xl leading-tight">{summary.checked.length ? `${summary.known.length} of ${summary.checked.length} sounds recognised today` : 'No sounds checked yet'}</h1>
          {mode === 'practised' && <p role="status" className="mt-3 rounded-2xl bg-emerald-50 p-3 font-bold text-emerald-900">Practice done. A few minutes again tomorrow helps the sounds stick.</p>}
          {summary.groups.map(group => <div key={group.id} className="mt-5">
            <h2 className="font-bold">{group.title} <span className="font-normal text-slate-500">· {group.known.length} of {group.checked.length}</span></h2>
            <ul className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">{group.checked.map(key => <SoundTile key={key} soundKey={key} mark={state.answers[key]}/>)}</ul>
          </div>)}
          {summary.stoppedEarly && summary.nextGroup && <p className="mt-4 text-slate-600">We stopped before “{summary.nextGroup.title.toLowerCase()}”. Those come once the sounds above feel easy.</p>}
        </div>

        {summary.focus.length > 0 ? <div className="mt-5 rounded-3xl bg-white p-6 shadow-md">
          <h2 className="font-bubble text-2xl">Practise these this week</h2>
          <p className="mt-1 text-slate-600">Two or three a day is plenty. Tap a sound to hear it.</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{summary.focus.map(key => <li key={key}>
            <button className="flex w-full items-center gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3 text-left" onClick={() => playSound(key)} aria-label={`Hear ${key}, as in ${PHONICS_SOUNDS[key].word}`}>
              <span className="text-3xl" aria-hidden="true">{PHONICS_SOUNDS[key].picture}</span>
              <span><span className="block text-3xl leading-none" style={letterFont}>{key}</span><span className="text-sm text-slate-600">as in {PHONICS_SOUNDS[key].word}</span></span>
            </button>
          </li>)}</ul>
          <h3 className="mt-5 font-bold">Ideas for home</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
            <li>Say the pure sound together (“sss”, not “suh”), then find two things at home that start with it.</li>
            <li>Write the letters big on paper. Your child traces them with a finger while saying the sound.</li>
            <li>Play “I spy” with sounds: “I spy something beginning with <em>{summary.focus[0]}</em>.”</li>
          </ul>
          <button className="bubble-btn mt-5 w-full px-6 py-4 text-lg print:hidden" style={{ ...brand, minHeight: 56 }} onClick={() => { trackEvent('phonics_practice_start', { sounds: summary.focus.length }); setMode('practice'); window.scrollTo(0, 0) }}>Practise these sounds now (2 minutes)</button>
        </div> : summary.checked.length > 0 && <div className="mt-5 rounded-3xl bg-white p-6 shadow-md"><h2 className="font-bubble text-2xl">Every sound recognised. Wonderful!</h2><p className="mt-2 text-slate-600">Next, try blending: say “c-a-t” slowly and ask your child which word it makes.</p></div>}

        <div className="mt-5 rounded-3xl p-6 text-white shadow-md print:hidden" style={brand}>
          <h2 className="font-bubble text-2xl">Keep practising, a few minutes a day</h2>
          <p className="mt-2 opacity-90">Sound Pop in Bloom Juniors has 60 sounds, picture words and blending games for ages 4 to 6, with a parent view of what your child tried.</p>
          <a href="/?app=1" onClick={() => trackEvent('sample_account_click', { sample: 'phonics-check', placement: 'result' })} className="mt-4 inline-flex min-h-12 items-center rounded-2xl bg-white px-5 py-3 font-black text-emerald-900">Create a parent account →</a>
        </div>

        <div className="mt-5 flex flex-wrap gap-3 print:hidden">
          <button className="rounded-full bg-white px-5 py-3 font-bold shadow" style={{ minHeight: 48 }} onClick={() => window.print()}>Print or save as PDF</button>
          <button className="rounded-full bg-white px-5 py-3 font-bold shadow" style={{ minHeight: 48 }} onClick={restart}>Check again</button>
          <a className="inline-flex items-center rounded-full bg-white px-5 py-3 font-bold shadow" style={{ minHeight: 48 }} href="/play/shadow">Try a free science activity →</a>
        </div>
        <div className="guest-parent-next print:hidden" style={{ margin: '20px 0 0' }}><ShareWithParent sample="phonics-check" text="A free 5-minute phonics check for FS2 and Year 1. Your child taps the sounds and you see which ones to practise:"/></div>
        <p className="mt-5 text-sm text-slate-500">This check shows which letters your child matched to a sound they heard today, on this device. It is not a school assessment, and it is not linked to any phonics scheme. Children learn sounds at different speeds; if you are worried, talk to your child’s teacher.</p>
      </section>}
    </main>
  </div>
}
