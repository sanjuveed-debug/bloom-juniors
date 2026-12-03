import React, { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import confetti from '../lib/celebrate.js'
import { useSpeech } from '../hooks/useSpeech.js'
import { speakThenAdvance } from '../utils/speechAdvance.js'
import YaagviCharacter from './YaagviCharacter.jsx'
import { useVisibilityTimers } from '../hooks/useVisibilityTimers.js'
import './tiny-choice.css'
import { useQuestionHistory } from '../hooks/useQuestionHistory.js'

export default function ToddlerChoiceAdventure({
  moduleId,
  title,
  place,
  instruction,
  questions,
  answerOf,
  optionsOf,
  promptOf,
  speechOf,
  hintOf,
  correctSpeechOf,
  renderVisual,
  renderOption,
  background = 'linear-gradient(145deg,#d4e9ed,#edf0dc)',
  level = 1,
  onBack,
  onDone,
  update, freshness,
}) {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [selected, setSelected] = useState(null)
  const [guideAnswer, setGuideAnswer] = useState(false)
  const [message, setMessage] = useState('')
  const [mascotState, setMascotState] = useState('wave')
  const [exploration, setExploration] = useState(null)
  const attemptsRef = useRef(0)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const activeRef = useRef(true)
  const timers = useVisibilityTimers()
  const reduced = useReducedMotion()
  const { speak, speaking, primeSpeech, stopSpeaking } = useSpeech()
  const current = questions[questionIndex]
  const recordQuestion=useQuestionHistory(`tiny-${moduleId}`,current?.id,update)
  const answer = answerOf(current)
  const options = optionsOf(current)

  const hearQuestion = (question = current) => {
    if (!question || !activeRef.current || lockedRef.current) return
    primeSpeech()
    speak(speechOf(question), { mood: 'question', rate: 0.84 })
  }

  useEffect(() => {
    activeRef.current = true
    const start = event => {
      if (event.detail?.moduleId !== moduleId) return
      timers.track(() => hearQuestion(questions[0]), 180)
    }
    window.addEventListener('bloom:module-started', start)
    return () => {
      window.removeEventListener('bloom:module-started', start)
      activeRef.current = false
      timers.clearAll()
    }
  // The game session is fixed for the lifetime of this mounted adventure.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId])

  const leave = () => {
    activeRef.current = false
    timers.clearAll()
    stopSpeaking()
    onBack()
  }

  const choose = option => {
    if (!activeRef.current || lockedRef.current || completedRef.current) return
    lockedRef.current = true
    stopSpeaking()
    setSelected(option)
    recordQuestion({firstTry:option===answer&&attemptsRef.current===0})

    if (option !== answer) {
      attemptsRef.current += 1
      const guided = attemptsRef.current >= 2
      setGuideAnswer(guided)
      setMascotState(guided ? 'point' : 'think')
      setMessage(guided ? 'Bumi made the matching choice glow!' : 'Good try — use Bumi’s clue!')
      const clue = guided
        ? `Look for the choice with the golden glow. ${hintOf(current)}`
        : hintOf(current)
      speakThenAdvance(speak, clue, { mood: 'guide', rate: 0.84 }, () => {
        setSelected(null)
        setMessage(guided ? 'Tap the glowing choice.' : '')
        lockedRef.current = false
      }, null, { minMs: 600, maxMs: 2200, scheduler: timers, isActive: () => activeRef.current })
      return
    }

    const nextScore = score + (attemptsRef.current === 0 ? 1 : 0)
    setScore(nextScore)
    setMascotState('celebrate')
    setMessage('You found it!')
    confetti({ particleCount: 18, spread: 55, startVelocity: 8, ticks: 20, origin: { y: .55 } })
    speakThenAdvance(speak, correctSpeechOf(current), { mood: 'celebrate', rate: 0.84 }, () => {
      if (questionIndex >= questions.length - 1) {
        completedRef.current = true
        onDone(nextScore, questions.length, { firstTryCorrect: nextScore, supportedCorrect: questions.length - nextScore, completedCorrect: questions.length })
        return
      }
      const nextIndex = questionIndex + 1
      attemptsRef.current = 0
      setSelected(null)
      setGuideAnswer(false)
      setMessage('')
      setQuestionIndex(nextIndex)
      lockedRef.current = false
      timers.track(() => hearQuestion(questions[nextIndex]), 160)
    }, null, { minMs: 700, maxMs: 2400, scheduler: timers, isActive: () => activeRef.current })
  }

  return (
    <div className={`tiny-choice${moduleId === 'numbers' ? ' tiny-choice-counting' : ''} relative min-h-[100dvh] overflow-hidden px-3 pb-8 pt-safe text-[#243f35]`} style={{ background }}>
      <header className="relative z-10 mx-auto flex max-w-4xl items-center justify-between py-3">
        <button onClick={leave} className="min-h-11 rounded-full border-2 border-[#9fbaad] bg-white/80 px-4 font-round text-sm font-black">← Home</button>
        <button aria-label="Hear Bumi read this question" disabled={selected !== null} onClick={() => hearQuestion()} className="flex min-h-11 items-center gap-2 rounded-full border-2 border-[#9fbaad] bg-white/80 px-4 font-round text-sm font-black disabled:opacity-60"><span className="text-xl">{speaking ? '🔊' : '🔈'}</span><span>Hear Bumi</span></button>
      </header>

      <main className="relative z-10 mx-auto mt-2 max-w-4xl rounded-[32px] border-4 border-white/35 bg-[#fff8e8]/95 p-4 text-[#3b1607] shadow-2xl sm:p-7">
        {freshness&&<p className="mb-2 font-round text-xs font-black text-emerald-900">{freshness}</p>}
        <div className="tiny-choice-intro-row flex items-center gap-3">
          <YaagviCharacter state={selected === null && exploration?.questionIndex === questionIndex ? 'point' : mascotState}
            reactionKey={exploration?.key || 0} attentionTarget={selected === null && exploration?.questionIndex === questionIndex ? exploration.target : null}
            autoIdle={2200} size={moduleId === 'numbers' ? 64 : 72} imageClassName="drop-shadow-md" />
          <div className="tiny-choice-intro min-w-0 flex-1">
            <p className="tiny-choice-kicker font-round text-xs font-black uppercase tracking-[.14em] text-[#a33b19]">Today’s little adventure</p>
            {level > 1 && <p data-testid="tiny-level" className="mb-0.5 inline-block whitespace-nowrap rounded-full bg-[#ffe08a] px-2 py-0.5 font-round text-[11px] font-black text-[#6b3a08]">{'⭐'.repeat(level)} Keep growing</p>}
            <p className="font-bubble text-base leading-tight sm:text-xl">{instruction}</p>
          </div>
          <span className="rounded-xl bg-[#3b1607] px-3 py-2 font-bubble text-sm text-white">{questionIndex + 1}/{questions.length}</span>
        </div>

        <div className="mt-3 flex gap-1.5" aria-label={`Question ${questionIndex + 1} of ${questions.length}`}>
          {questions.map((_, index) => <span key={index} className={`h-2 flex-1 rounded-full ${index < questionIndex ? 'bg-emerald-500' : index === questionIndex ? 'bg-orange-500' : 'bg-[#dec9a7]'}`} />)}
        </div>

        <motion.section key={`${moduleId}-${questionIndex}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .2, ease: [.23, 1, .32, 1] }} className="mt-5 text-center">
          <div className="mx-auto grid min-h-44 max-w-xl place-items-center rounded-[28px] border-2 border-[#efd4a6] bg-white/80 p-4 shadow-inner">
            {renderVisual(current, { disabled: selected !== null, onCounted: target => {
              if (!lockedRef.current) setExploration(previous => ({ key: (previous?.key || 0) + 1, questionIndex, target }))
            } })}
          </div>
          <h2 className="mt-4 font-bubble text-2xl leading-tight sm:text-3xl">{promptOf(current)}</h2>
          <p aria-live="polite" className={`mt-2 min-h-6 font-round text-sm font-black ${message === 'You found it!' ? 'text-emerald-700' : 'text-[#a4481f]'}`}>{message}</p>
        </motion.section>

        <div className="mx-auto mt-3 grid max-w-2xl grid-cols-3 gap-2 sm:gap-4">
          {options.map(option => {
            const isAnswer = option === answer
            const isSelected = selected === option
            const guided = guideAnswer && isAnswer
            return (
              <motion.button
                key={String(option)}
                data-companion-answer={isAnswer ? 'correct' : 'wrong'}
                onClick={() => choose(option)}
                disabled={selected !== null}
                className={`relative min-h-20 rounded-2xl border-[3px] px-2 py-3 font-bubble text-base shadow-md transition-colors duration-100 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#243f35] sm:text-xl ${
                  isSelected && isAnswer ? 'border-emerald-600 bg-emerald-500 text-white' :
                  isSelected ? 'border-amber-600 bg-amber-100 text-[#6b4519]' :
                  guided ? 'border-amber-500 bg-amber-100 text-[#5b2b0c] ring-4 ring-amber-300' :
                  'border-[#e8c996] bg-white text-[#4a1c0b]'
                }`}
              >
                {renderOption ? renderOption(option, current) : option}
              </motion.button>
            )
          })}
        </div>
      </main>
    </div>
  )
}
