import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import BumiCharacter from '../components/BumiCharacter.jsx'
import LessonHeader from '../components/LessonHeader.jsx'
import AdventureFinishChoices from '../components/AdventureFinishChoices.jsx'
import { useSpeech } from '../hooks/useSpeech.js'
import { useActivityNarration } from '../hooks/useActivityNarration.js'
import { MIX_ROUNDS, MIX_HOME_PROMPT, MIX_TOTAL, normalizeMixingLab, applyMixingLab } from '../utils/mixingLab.js'
import './mixing-lab.css'

// One bench scene per reaction. "reacted" shows the result; CSS animates the
// change and reduced motion shows the finished picture straight away.
const LIQUID = { fizz: '#f3e7b4', cabbage: '#7a4ea6', foam: '#dbeefc', dryice: '#bfe3ea', sodium: '#cfe6ef' }
const bubbles = (count, colour, seed) => Array.from({ length: count }, (_, i) => <circle key={i} className="mix-bubble" style={{ animationDelay: `${(i * 137 + seed) % 900}ms` }} cx={360 + ((i * 53 + seed) % 150)} cy={250 - (i % 3) * 12} r={5 + (i % 4) * 3} fill={colour} opacity=".85"/>)

function MixStage({ item, reacted, free }) {
  const label = reacted ? `${item.first} and ${item.second} mixed: ${item.result.toLowerCase()}.` : `A jar of ${item.first} on a bench, with ${item.second} ready to add.`
  return <svg className="mix-stage" viewBox="0 0 900 360" role="img" aria-label={label} data-mix-id={item.id} data-mix-reacted={reacted ? 'true' : 'false'}>
    <defs><linearGradient id="mix-room" x2="0" y2="1"><stop stopColor="#fff8e6"/><stop offset="1" stopColor="#f3e4c6"/></linearGradient><clipPath id="mix-jar"><path d="M345 120H535V300Q535 322 513 322H367Q345 322 345 300Z"/></clipPath></defs>
    <rect width="900" height="360" rx="28" fill="url(#mix-room)"/>
    <path d="M0 322H900V360H0Z" fill="#c9a776"/><path d="M0 322H900" stroke="#a8864f" strokeWidth="4"/>
    {item.shelf === 'lab' && <g className="mix-screen"><rect x="300" y="60" width="280" height="262" rx="12" fill="#dff1f7" opacity=".45" stroke="#8fb9c6" strokeWidth="3"/><text x="440" y="86" textAnchor="middle" fontSize="15" fontFamily="Nunito, sans-serif" fontWeight="800" fill="#2f5c6b">SAFETY SCREEN</text></g>}
    <g clipPath="url(#mix-jar)">
      <rect className="mix-liquid" x="345" y="190" width="190" height="140" fill={reacted && item.id === 'cabbage' ? '#e94b8a' : LIQUID[item.id]}/>
      {reacted && item.id === 'fizz' && <g className="mix-rise">{bubbles(14, '#fffdf0', 3)}</g>}
      {reacted && item.id === 'sodium' && <g className="mix-rise">{bubbles(9, '#ffffff', 11)}</g>}
      {reacted && item.id === 'foam' && <path className="mix-foam" d="M345 200Q380 150 440 190T535 200V330H345Z" fill="#fff6dd"/>}
    </g>
    {reacted && item.id === 'dryice' && <g className="mix-cloud">{[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={440 + (i - 2) * 70} cy={180 - (i % 2) * 20} rx="80" ry="44" fill="#e3eef3" stroke="#8fb9c6" strokeWidth="4" opacity=".95"/>)}<ellipse cx="440" cy="300" rx="260" ry="40" fill="#e3eef3" stroke="#8fb9c6" strokeWidth="4" opacity=".85"/></g>}
    {reacted && item.id === 'foam' && <path className="mix-fountain" d="M400 120Q440 -40 480 120Q440 60 400 120Z" fill="#fff6dd" stroke="#f3dca4" strokeWidth="4"/>}
    {reacted && item.id === 'sodium' && <g className="mix-flame"><path d="M418 150Q440 95 462 150Q475 185 440 195Q405 185 418 150Z" fill="#ffb347"/><path d="M430 160Q440 130 450 160Q455 180 440 184Q425 180 430 160Z" fill="#fff0a3"/><circle className="mix-bead" cx="440" cy="190" r="9" fill="#d9dde3" stroke="#8f98a3" strokeWidth="2"/></g>}
    <path d="M345 120H535V300Q535 322 513 322H367Q345 322 345 300Z" fill="none" stroke="#7d6a52" strokeWidth="6"/><path d="M335 120H545" stroke="#7d6a52" strokeWidth="8" strokeLinecap="round"/>
    <g className={`mix-adder ${reacted ? 'mix-added' : ''}`}>{item.id === 'cabbage' ? <g><ellipse cx="620" cy="110" rx="36" ry="26" fill="#f6d64b" stroke="#c9a92b" strokeWidth="3"/><path d="M598 110H642M620 92V128" stroke="#f0e39c" strokeWidth="3"/></g> : item.id === 'fizz' ? <g><path d="M598 60H642L648 150H592Z" fill="#fffdf0" stroke="#9db7a8" strokeWidth="4"/><rect x="606" y="42" width="28" height="18" rx="4" fill="#9db7a8"/></g> : item.id === 'foam' ? <g><rect x="596" y="70" width="48" height="60" rx="10" fill="#e8d7b0" stroke="#a88f5d" strokeWidth="3"/><text x="620" y="108" textAnchor="middle" fontSize="18" fontFamily="Nunito, sans-serif" fontWeight="900" fill="#6e5a2e">yeast</text></g> : item.id === 'dryice' ? <g><rect x="596" y="86" width="48" height="44" rx="8" fill="#eaf6fb" stroke="#9fc6d4" strokeWidth="4"/><path d="M604 96L636 120M636 96L604 120" stroke="#c6e2ec" strokeWidth="4"/></g> : <g><circle cx="620" cy="110" r="12" fill="#d9dde3" stroke="#8f98a3" strokeWidth="3"/><path d="M632 100L690 70" stroke="#8f98a3" strokeWidth="6" strokeLinecap="round"/></g>}</g>
    <g fill="#4a3d2c" fontSize="19" fontFamily="Nunito, sans-serif" fontWeight="800" textAnchor="middle"><text x="440" y="350">{item.first}</text><text x="640" y="350">{item.second}</text></g>
    {free && <text x="150" y="60" fontSize="18" fontFamily="Nunito, sans-serif" fontWeight="800" fill="#6a5a44">Look again</text>}
  </svg>
}

export default function MixingLab({ progress = {}, update, onBack, guest = false, onNext, nextLabel }) {
  const state = normalizeMixingLab(progress.mixingLab)
  const item = MIX_ROUNDS[state.round]
  const speech = useSpeech()
  const complete = state.phase === 'complete'
  const [openedComplete] = useState(complete)
  const [freeRound, setFreeRound] = useState(0)
  const [freeReacted, setFreeReacted] = useState(false)
  const reducedMotion = useReducedMotion()
  const dispatch = action => update(p => applyMixingLab(p, action))
  // The result stays on screen for a moment before the next step is offered.
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (state.phase !== 'observe') { setSettled(false); return undefined }
    if (reducedMotion) { setSettled(true); return undefined }
    const timer = setTimeout(() => setSettled(true), 1500)
    return () => clearTimeout(timer)
  }, [state.round, state.phase, reducedMotion])
  const safety = item.shelf === 'lab' ? 'This one is for scientists in a lab. We watch from here.' : 'This one is safe to try at home with a grown-up.'
  const cue = complete ? 'You predicted five reactions and watched every one. Some fizz, some change colour, some make clouds. Look again at any of them, or finish for now.'
    : state.phase === 'predict' ? `${item.question} ${item.choices.join(', or ')}? ${safety}`
    : state.phase === 'mix' ? `You said ${state.prediction.toLowerCase()}. Tap ${item.action.toLowerCase()} and watch closely.`
    : item.explanation
  const voice = useActivityNarration({ ...speech, cue: `${state.round}-${state.phase}`, text: cue })
  const shown = complete ? MIX_ROUNDS[freeRound] : item
  return <main className="mix-page">
    <LessonHeader onBack={onBack} voice={voice}/>
    <section className="mix-lab">
      <div className="mix-title"><p>BUMI’S MIXING LAB · AGES 4–6</p><h1>{complete ? 'Five mixes. Five surprises.' : 'What happens when we mix them?'}</h1><p>{complete ? 'Your mixing journal' : `Experiment ${state.round + 1} of ${MIX_TOTAL} · ${state.phase === 'predict' ? 'Make a prediction' : state.phase === 'mix' ? 'Mix and watch' : 'Look what happened'}`}</p></div>
      {!complete && <p className={`mix-shelf mix-shelf-${item.shelf}`}>{item.shelf === 'lab' ? 'LAB SHELF · WATCH ONLY · NOT AT HOME' : 'KITCHEN SHELF · TRY AT HOME WITH A GROWN-UP'}</p>}
      <div className="mix-guide"><BumiCharacter size={110} state={complete && !openedComplete ? 'celebrate' : state.phase === 'observe' ? settled ? 'nod' : 'wonder' : complete ? 'nod' : 'think'} reactionKey={`${state.round}-${state.phase}-${settled}`} autoIdle={1200} talking={speech.speaking}/><p role="status">{state.phase === 'predict' ? item.question : cue}</p></div>
      <div className="mix-board"><MixStage item={shown} reacted={complete ? freeReacted : state.phase === 'observe'} free={complete}/></div>
      <motion.div className="mix-actions" key={`${state.round}-${state.phase}`} initial={{ opacity: reducedMotion ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] }}>
        {complete ? <>
          <h2>Look again. Pick a mix.</h2>
          <div className="mix-free" role="group" aria-label="Choose a reaction to watch again">{MIX_ROUNDS.map((r, i) => <button key={r.id} className={i === freeRound ? 'mix-selected' : ''} aria-pressed={i === freeRound} onClick={() => { setFreeRound(i); setFreeReacted(false) }}>{r.second}</button>)}</div>
          <button className="mix-primary" onClick={() => setFreeReacted(v => !v)}>{freeReacted ? 'Start again' : shown.action}</button>
          <div className="mix-journal">{MIX_ROUNDS.map((r, i) => <div key={r.id}><strong>{r.first} + {r.second}</strong><span>You said: {state.observations[i]?.prediction}</span><span>We saw: {r.result}</span><em>{r.shelf === 'lab' ? 'Lab only' : 'Try at home'}</em></div>)}</div>
          <div className="mix-home"><h3>Make bubbles together</h3><p>{MIX_HOME_PROMPT}</p><button className="mix-secondary" onClick={() => speech.speak(MIX_HOME_PROMPT)}>Hear the home idea</button></div>
          <p className="mix-small">{guest ? 'Saved in this browser only.' : 'Your first completed lab is saved with this child profile.'} Predictions are not scored.</p>
          <AdventureFinishChoices nextLabel={nextLabel} onContinue={onNext} onFinish={onBack} onReplay={() => { setFreeRound(0); setFreeReacted(false); dispatch({ type: 'REPLAY' }) }}/>
          <details><summary>For grown-ups: what is real here</summary><p>Every reaction is drawn, not filmed, and shows what really happens at a child’s level of detail. The kitchen shelf (vinegar and baking soda, red cabbage and lemon) is safe to repeat with an adult. The lab shelf (hydrogen peroxide foam, dry ice, sodium) is shown so children can wonder about it; those need trained adults, gloves or a screen, and are never for home. The sources for each explanation are listed in Bloom’s lesson notes.</p><a href="https://www.sciencebuddies.org/stem-activities/baking-soda-vinegar-balloon" target="_blank" rel="noreferrer">Try the Science Buddies baking soda and vinegar activity</a></details>
        </> : state.phase === 'predict' ? <div className="mix-predictions">{item.choices.map((choice, i) => <button key={choice} onClick={() => dispatch({ type: 'PREDICT', prediction: choice })}><span aria-hidden="true">{i === 0 ? '✦' : '○'}</span>{choice}</button>)}</div>
        : state.phase === 'mix' ? <button className="mix-primary" onClick={() => dispatch({ type: 'MIX' })}>{item.action} →</button>
        : <><p className="mix-observation">{state.prediction === item.result || (item.id === 'cabbage' && state.prediction === 'Change colour') ? `You predicted it: ${item.result.toLowerCase()}.` : `You said ${state.prediction.toLowerCase()}. We saw: ${item.result.toLowerCase()}. Good test!`}</p>{settled && <button className="mix-primary" onClick={() => dispatch({ type: 'NEXT' })}>{state.round === MIX_TOTAL - 1 ? 'See our mixing journal' : 'Next experiment'} →</button>}</>}
      </motion.div>
    </section>
  </main>
}

import './compact-discovery.css'
