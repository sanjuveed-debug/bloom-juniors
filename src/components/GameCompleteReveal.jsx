import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import YaagviCharacter from './YaagviCharacter.jsx'
import { useVisibilityTimers } from '../hooks/useVisibilityTimers.js'
import { getCompletionSummary } from '../utils/completionSummary.js'
import { getActivityHomeIdea } from '../utils/activityHomeIdeas.js'
import './game-complete.css'

const COPY = {
  toddler: { eyebrow: 'YOU FINISHED!', title: 'Happy treasure dance!', replay: 'Play again' },
  early: { eyebrow: 'STOP EXPLORED', title: 'You moved the adventure!', replay: 'Replay this game' },
  junior: { eyebrow: 'MISSION COMPLETE', title: 'Expedition progress saved!', replay: 'Retry this mission' },
}
const SPARKLES = [[8, 18], [19, 64], [31, 12], [43, 74], [58, 18], [69, 66], [82, 13], [91, 55]]

export default function GameCompleteReveal({ ageGroup = 'early', place, icon, result = {}, treasureMessage = '', nextActivity = null, onReplay, onContinue, onHome }) {
  const copy = COPY[ageGroup] || COPY.early
  const reducedMotion = useReducedMotion()
  const [phase, setPhase] = useState(reducedMotion ? 2 : 0)
  const [skipped, setSkipped] = useState(false)
  const quiet = reducedMotion || skipped
  const dialog = useRef(null)
  const previousOverflow = useRef('')
  const { track, clearAll } = useVisibilityTimers()
  const summary = getCompletionSummary(result)
  const nextTitle = result.starterPath?.complete
    ? 'You explored this trail. Take a break, or explore more.'
    : result.starterPath?.nextTitle || (nextActivity ? `${nextActivity.icon} ${nextActivity.label}` : 'Choose another adventure whenever you are ready.')
  const closeWith = action => {
    dialog.current.close()
    document.body.style.overflow = previousOverflow.current
    action?.()
  }

  useLayoutEffect(() => {
    const node = dialog.current
    const overflow = document.body.style.overflow
    previousOverflow.current = overflow
    document.body.style.overflow = 'hidden'
    if (!node.open) node.showModal()
    node.querySelector('h2')?.focus({ preventScroll: true })
    return () => { if (node.open) node.close(); document.body.style.overflow = overflow }
  }, [])
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('bloom:fullscreen-overlay', { detail: { hidden: true } }))
    if (reducedMotion) setPhase(2)
    else {
      track(() => setPhase(current => Math.max(current, 1)), 520)
      track(() => setPhase(2), 1420)
    }
    return () => {
      clearAll()
      window.dispatchEvent(new CustomEvent('bloom:fullscreen-overlay', { detail: { hidden: false } }))
    }
  }, [reducedMotion, track, clearAll])

  return <dialog
    ref={dialog}
    data-testid="game-complete-reveal"
    className="game-complete-dialog"
    aria-labelledby="completion-title"
    onCancel={event => { event.preventDefault(); event.stopPropagation(); closeWith(onHome) }}
    onClose={() => { if (!dialog.current?.open) window.dispatchEvent(new CustomEvent('bloom:fullscreen-overlay', { detail: { hidden: false } })) }}
  >
    <motion.section
      className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-[30px] border-[3px] border-[#ffd76b] bg-[#fff5df] shadow-2xl"
      initial={quiet ? false : { opacity: 0, transform: 'translateY(16px) scale(.96)' }}
      animate={{ opacity: 1, transform: 'translateY(0) scale(1)' }}
      transition={{ duration: quiet ? 0 : .25, ease: [.23, 1, .32, 1] }}
    >
      <header className="flex items-center justify-between gap-3 px-3 py-2">
        {phase < 2
          ? <button type="button" aria-label="Skip celebration animation" onClick={() => { clearAll(); setSkipped(true); setPhase(2) }} className="min-h-11 rounded-full px-3 font-round text-sm font-black text-[#542045]">Skip animation »</button>
          : <span className="font-round text-xs font-black tracking-wider text-[#7b543d]">ONE LITTLE ADVENTURE</span>}
        <button type="button" onClick={() => closeWith(onHome)} className="min-h-11 rounded-full border-2 border-[#6d315d]/20 bg-white px-4 font-round text-sm font-black text-[#542045]">Finish for now</button>
      </header>
      <div className="relative h-[170px] overflow-hidden border-y-2 border-[#e9ad4a]/25 bg-[radial-gradient(circle_at_50%_74%,#ffe36f_0%,#f5a7c8_34%,#7a3bad_100%)] sm:h-[220px]">
        {phase >= 1 && !quiet && <div data-testid="completion-sparkles" className="pointer-events-none absolute inset-0" aria-hidden="true">
          {SPARKLES.map(([left, top], index) => <motion.span key={left} className="absolute text-lg text-[#fff2a8]" style={{ left: `${left}%`, top: `${top}%` }}
            initial={{ opacity: 0, transform: 'scale(.95)' }}
            animate={{ opacity: [0, 1, 0], transform: ['scale(.95)', 'scale(1.2)', 'scale(.95)'] }}
            transition={{ duration: 1.2, delay: index * .06 }}
          >✦</motion.span>)}
        </div>}
        <div className="absolute -bottom-2 left-5 h-[160px] w-[135px] sm:left-12 sm:h-[210px] sm:w-[180px]">
          <YaagviCharacter state={skipped ? 'idle' : phase >= 1 ? 'celebrate' : 'wave'} size="100%" autoIdle={1600} imageClassName="drop-shadow-2xl" />
        </div>
        <motion.div data-testid="animated-reward-chest" className="absolute -bottom-2 right-0 h-[145px] w-[180px] sm:right-12 sm:h-[200px] sm:w-[250px]"
          initial={quiet ? false : { opacity: .3, transform: 'translateY(16px) scale(.95)' }}
          animate={phase >= 1 ? { opacity: 1, transform: 'translateY(0) scale(1)' } : { opacity: .3, transform: 'translateY(16px) scale(.95)' }}
          transition={{ duration: quiet ? 0 : .5, ease: [.23, 1, .32, 1] }}
        ><img src="/bloom-reward-chest-v1.webp" alt="An open Bloom treasure chest" className="h-full w-full object-contain drop-shadow-2xl" /></motion.div>
      </div>
      <div className="p-5 sm:p-8">
        <p className="font-round text-[10px] font-black uppercase tracking-[.2em] text-[#a33e18]">{copy.eyebrow}</p>
        <div className="mt-1 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="completion-title" tabIndex={-1} className="font-bubble text-2xl leading-tight text-[#351407] sm:text-4xl">{copy.title}</h2>
            <p className="mt-1 font-round text-sm font-bold text-[#7b4a2e]">{icon} {place}</p>
          </div>
          {summary.stars !== null && <div data-testid="completion-stars" className="flex shrink-0 items-center gap-1 font-bubble text-xl text-[#8b591b]" aria-label={`${summary.stars} stars earned`}><span aria-hidden="true">⭐</span><span>+{summary.stars}</span></div>}
        </div>
        <p className="mt-3 font-bubble text-lg text-[#542219]">{summary.text}</p>
        {summary.support && <p className="mt-1 font-round text-sm text-[#7b543d]">{summary.support}</p>}
        <p className="mt-2 font-round text-sm font-bold text-[#694021]">{treasureMessage || result.reward || 'Your activity result is saved.'}</p>
        <section className="mt-4 rounded-2xl bg-[#e8efdc] p-4 text-[#2e5142]" aria-label="Try together away from the screen">
          <h3 className="font-round text-xs font-black uppercase tracking-wider">One idea to take with you</h3>
          <p className="mt-2 font-round text-sm font-bold leading-relaxed">{getActivityHomeIdea(result.module)}</p>
        </section>
        <div hidden={phase < 2}>
          <p data-testid="completion-next-preview" className="mt-4 font-round text-sm font-bold text-[#694021]">{nextTitle}</p>
          {result.starterPath && <div data-testid="starter-path-completion" className="mt-3 rounded-xl bg-white/60 p-3">
            <div className="flex justify-between gap-3 font-round text-xs font-black text-[#542045]"><span>{result.starterPath.chapter||'Your adventure trail'}</span><span>{result.starterPath.chapter&&result.starterPath.completed===0?'New missions ready':`${result.starterPath.completed} of ${result.starterPath.total}`}</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#ead8e3]"><div className="h-full rounded-full bg-[#e83f83]" style={{ width: `${Math.max(0, Math.min(100, (result.starterPath.completed / (result.starterPath.total || 1)) * 100))}%` }}/></div>
          </div>}
          {result.firstMission && <p data-testid="first-mission-return-preview" className="mt-3 font-round text-sm text-[#7b543d]">Come back when you are ready. Missing a day never removes your progress. A grown-up can choose a gentle reminder in the parent area.</p>}
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <button data-testid="completion-continue" onClick={() => closeWith(onContinue)} className="min-h-14 rounded-2xl bg-gradient-to-r from-[#f06a35] to-[#e83f83] px-5 font-bubble text-lg text-white shadow-lg">{nextActivity ? `Next: ${nextActivity.icon} ${nextActivity.label} →` : 'Return to Bloom Home'}</button>
            <button onClick={() => closeWith(onReplay)} className="min-h-14 rounded-2xl border-2 border-[#6d315d]/20 bg-white/85 px-5 font-bubble text-lg text-[#542045]">↻ {copy.replay}</button>
          </div>
          {nextActivity && <button onClick={() => closeWith(onHome)} className="mt-3 min-h-11 w-full font-round text-sm font-black text-[#7b543d] underline">Return to Bloom Home</button>}
        </div>
      </div>
    </motion.section>
  </dialog>
}
