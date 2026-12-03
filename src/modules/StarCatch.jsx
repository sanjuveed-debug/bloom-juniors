import React, { useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import confetti from '../lib/celebrate.js'
import { useSpeech } from '../hooks/useSpeech'
import { useVisibilityTimers } from '../hooks/useVisibilityTimers'
import StarCatchSky from '../components/StarCatchSky.jsx'
import { THEMES } from '../themes'
import { speakThenAdvance } from '../utils/speechAdvance'
import { useYaagviReactions } from '../components/InteractiveYaagvi'
import { pickFreshQuestions } from '../utils/learningHistory.js'
import { useQuestionHistory } from '../hooks/useQuestionHistory.js'
import QuestionFreshness from '../components/QuestionFreshness.jsx'

// Common-word matching practice; decodability depends on phonics already learned.
const WORD_SETS = [
  ['I', 'the', 'to', 'no', 'go', 'into', 'he', 'she', 'we', 'me', 'be', 'was', 'my', 'you'],
  ['they', 'her', 'all', 'are', 'said', 'have', 'like', 'so', 'do', 'some', 'come', 'were', 'there', 'little'],
  ['one', 'when', 'what', 'out', 'oh', 'their', 'people', 'could', 'asked', 'looked', 'called', 'many', 'would', 'should'],
  ['every', 'again', 'because', 'once', 'always', 'want', 'two', 'four', 'where', 'who', 'water', 'of', 'put', 'push', 'pull', 'full'],
]

function getActiveWords(sessionsPlayed) {
  if (sessionsPlayed >= 6) return WORD_SETS.flat()
  if (sessionsPlayed >= 4) return [...WORD_SETS[0], ...WORD_SETS[1], ...WORD_SETS[2]]
  if (sessionsPlayed >= 2) return [...WORD_SETS[0], ...WORD_SETS[1]]
  return WORD_SETS[0]
}

function getWordSetLevel(sessionsPlayed) {
  if (sessionsPlayed >= 6) return 4
  if (sessionsPlayed >= 4) return 3
  if (sessionsPlayed >= 2) return 2
  return 1
}

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5) }

// Listening and picture matching, not a test of independent sentence reading.
const SENTENCE_BANK = [
  { text: 'I can see the cat.',     match: '🐱', other: '🐶' },
  { text: 'The dog can run.',       match: '🐶', other: '🐱' },
  { text: 'The sun is hot.',      match: '☀️', other: '🌙' },
  { text: 'She can hop like a frog.', match: '🐸', other: '🐢' },
  { text: 'He has a big hat.',      match: '🎩', other: '👞' },
  { text: 'The pig is in the mud.', match: '🐷', other: '🐄' },
  { text: 'I can run to you.',      match: '🏃', other: '🚶' },
  { text: 'I can see a bed.',       match: '🛏️', other: '🪑' },
  { text: 'The duck can swim.',     match: '🦆', other: '🐔' },
  { text: 'I have a bag.',          match: '🎒', other: '🎩' },
]

function SentenceMatchPhase({ theme, speak, onComplete, onBack, hidden, progress, onUpdateProgress }) {
  const [questions] = useState(() =>
    pickFreshQuestions(SENTENCE_BANK,{history:progress.learningHistory,moduleId:'tricky-sentences',size:3,keyOf:item=>item.text}).map(q => ({ ...q, options: shuffle([q.match, q.other]) }))
  )
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [picked, setPicked] = useState(null)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const timers = useVisibilityTimers()
  const { track, clearAll } = timers
  const activeRef = useRef(true)
  const supportedRef = useRef(0)
  const missedRef = useRef(false)
  const current = questions[q]
  useQuestionHistory('tricky-sentences',current?.text,onUpdateProgress)

  useLayoutEffect(() => {
    activeRef.current = true
    return () => { activeRef.current = false; clearAll() }
  }, [clearAll])

  useEffect(() => {
    let cancelled = false
    track(() => { if (!cancelled) speak(current.text, { mood: 'instruct', rate: 0.85 }) }, 400)
    return () => { cancelled = true }
  }, [current.text, speak, track])

  const handlePick = (emoji) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    clearAll()
    setPicked(emoji)
    const correct = emoji === current.match
    const nextScore = score + (correct && !missedRef.current ? 1 : 0)
    const supported = supportedRef.current + (correct && missedRef.current ? 1 : 0)
    if (correct) {
      setScore(nextScore)
      supportedRef.current = supported
      confetti({ particleCount: 70, spread: 90, origin: { x: 0.5, y: 0.6 } })
    }
    if (!correct) missedRef.current = true
    setFeedback(correct ? 'correct' : 'wrong')
    const feedbackText = correct ? `Yes! ${current.text} Brilliant!` : `Let's listen again. ${current.text}`
    speakThenAdvance(speak, feedbackText, { mood: correct ? 'celebrate' : 'instruct', rate: 0.85 }, () => {
      setFeedback(null)
      setPicked(null)
      if (!correct) {
        lockedRef.current = false
        return
      }
      if (q + 1 >= questions.length) {
        completedRef.current = true
        onComplete(nextScore, questions.length, supported)
      } else {
        setQ(v => v + 1)
        missedRef.current = false
        lockedRef.current = false
      }
    }, null, { minMs: 1200, maxMs: 6000, scheduler: timers, isActive: () => activeRef.current })
  }

  return (
    <div className={`star-catch flex flex-col items-center px-6 pt-4 pb-5${hidden ? ' is-hidden' : ''}`}
      style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
      <button onClick={onBack} aria-label="Back to adventure" className="self-start w-11 h-11 rounded-full bg-white shadow mb-4">←</button>
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4"
          style={{ background: theme.primary + '20' }}>
          <span>📖</span>
          <p className="font-round text-sm font-bold" style={{ color: theme.text }}>Bonus: Listen and match!</p>
        </div>
        <p className="font-bubble text-2xl mb-2" style={{ color: theme.text }}>{current.text}</p>
        <motion.button whileTap={{ scale: 0.9 }} onClick={() => speak(current.text, { rate: 0.85 })}
          className="min-h-11 px-5 py-1.5 rounded-full font-round text-sm"
          style={{ background: theme.primary + '20', color: theme.text }}>
          🔊 Hear it
        </motion.button>
      </div>
      <div className="grid grid-cols-2 gap-6 w-full max-w-xs">
        {current.options.map(opt => (
          <motion.button key={opt} data-companion-answer={opt === current.match ? 'correct' : 'wrong'} whileTap={{ scale: 0.85 }} onClick={() => handlePick(opt)}
            disabled={feedback !== null}
            className="aspect-square rounded-3xl flex items-center justify-center text-6xl shadow-xl"
            style={{
              background: feedback === 'correct' && opt === current.match ? '#22C55E55' : theme.card,
              border: `3px solid ${picked === opt ? (opt === current.match ? '#22C55E' : '#EF4444') : 'rgba(255,255,255,0.4)'}`,
            }}>
            {opt}
          </motion.button>
        ))}
      </div>
      <p className="font-round text-sm mt-8 opacity-60" style={{ color: theme.text }}>{q + 1} / {questions.length}</p>
    </div>
  )
}

const STAR_COLORS = ['#FFD700', '#FF6B9D', '#38BDF8', '#A78BFA']

function makeStars(targetWord, activeWords) {
  const others = shuffle(activeWords.filter(w => w !== targetWord)).slice(0, 3)
  return shuffle([targetWord, ...others]).map((word, i) => ({
    id: i,
    word,
    isTarget: word === targetWord,
    color: STAR_COLORS[i],
  }))
}

export default function StarCatch({ avatar, progress, onAddStars, onBack, profileName, onUpdateProgress }) {
  const theme = THEMES[avatar] || THEMES.rumi
  const { speak, stopSpeaking } = useSpeech()
  const reduced = useReducedMotion()

  const sessionsPlayed = progress?.tricky?.sessionsPlayed || 0
  const activeWords = useRef(getActiveWords(sessionsPlayed)).current
  const setLevel    = getWordSetLevel(sessionsPlayed)
  const shuffledWords = useRef(pickFreshQuestions(activeWords,{history:progress.learningHistory,moduleId:'tricky',seed:sessionsPlayed+1})).current

  const [wordIndex, setWordIndex] = useState(0)
  const [stars, setStars]         = useState(() => makeStars(shuffledWords[0], activeWords))
  const [caught, setCaught]       = useState(new Set())
  const [shaking, setShaking]     = useState(new Set())
  const [score, setScore]         = useState(0)
  const [round, setRound]         = useState(1)
  const [feedback, setFeedback]   = useState(null)
  const [wrongWords, setWrongWords] = useState([])
  const [phase, setPhase] = useState('catch')
  const totalRounds = 12
  const completedRef = useRef(false)
  const timers = useVisibilityTimers()
  const { track, clearAll } = timers
  const activeRef = useRef(true)
  const lockedRef = useRef(false)
  const awardedRef = useRef(false)
  const missedRef = useRef(false)
  const firstTryRef = useRef(0)
  const supportedRef = useRef(0)
  const [hidden, setHidden] = useState(false)

  useLayoutEffect(() => {
    activeRef.current = true
    return () => { activeRef.current = false; clearAll() }
  }, [clearAll])
  useEffect(() => {
    const sync = () => setHidden(document.hidden)
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  const leave = () => {
    activeRef.current = false
    clearAll()
    stopSpeaking()
    onBack()
  }
  const complete = useCallback((sentenceCorrect = 0, sentenceTotal = 0, sentenceSupported = 0) => {
    if (!activeRef.current || awardedRef.current) return
    awardedRef.current = true
    const firstTryCorrect = firstTryRef.current + sentenceCorrect
    const supportedCorrect = supportedRef.current + sentenceSupported
    onAddStars('tricky', totalRounds + sentenceCorrect, {
      total: totalRounds + sentenceTotal,
      correct: firstTryCorrect, firstTryCorrect, supportedCorrect,
      completedCorrect: firstTryCorrect + supportedCorrect,
      struggles: wrongWords,
    })
    setPhase('done')
  }, [onAddStars, wrongWords])

  const currentWord = shuffledWords[wordIndex % shuffledWords.length]
  const recordQuestion=useQuestionHistory('tricky',phase==='catch'?currentWord:null,onUpdateProgress)

  const { reaction: yaagviReaction, react: reactYaagvi } = useYaagviReactions({
    activityKey: `${phase}-${wordIndex}-${round}`,
    active: phase === 'catch',
  })

  // Speak the instruction whenever the word changes
  useEffect(() => {
    if (phase !== 'catch') return
    let cancelled = false
    reactYaagvi('question')
    track(() => {
      if (!cancelled) speak(`Find the word: ${currentWord}`, { mood: 'instruct' })
    }, 400)
    return () => { cancelled = true }
  }, [currentWord, phase, speak, reactYaagvi, track])

  const nextRound = useCallback(() => {
    const nextIdx = (wordIndex + 1) % shuffledWords.length
    setWordIndex(nextIdx)
    setStars(makeStars(shuffledWords[nextIdx], activeWords))
    setCaught(new Set())
    setShaking(new Set())
    setFeedback(null)
    missedRef.current = false
    lockedRef.current = false
  }, [wordIndex, shuffledWords, activeWords])

  const handleStarClick = useCallback((star) => {
    if (lockedRef.current || completedRef.current || !activeRef.current) return
    lockedRef.current = true
    clearAll()
    recordQuestion({firstTry:star.isTarget&&!missedRef.current})

    if (star.isTarget) {
      // Correct — celebrate (no need to speak star.word; celebrate message includes the word)
      setCaught(prev => new Set([...prev, star.id]))
      const finalScore = score + 1
      setScore(finalScore)
      if (missedRef.current) supportedRef.current++
      else firstTryRef.current++
      reactYaagvi('correct', { streak: finalScore % 3 === 0 ? 3 : 1 })
      setFeedback({ type: 'correct', msg: `✨ "${currentWord.toUpperCase()}" — well done!` })
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { x: 0.5, y: 0.6 },
        colors: ['#FFD700', '#FF6B9D', '#A78BFA'],
      })
      const feedbackText = `Yes! ${currentWord}! Brilliant, ${profileName || 'superstar'}!`
      if (round >= totalRounds) {
        completedRef.current = true
        reactYaagvi('complete')
        speakThenAdvance(speak, feedbackText, { mood: 'celebrate' }, () => {
          if (setLevel >= 2) {
            setPhase('sentences')
          } else {
            complete()
          }
        }, null, { minMs: 900, maxMs: 6000, scheduler: timers, isActive: () => activeRef.current })
      } else {
        // Wait for the celebrate speech to finish before the next instruction fires
        speakThenAdvance(speak, feedbackText, { mood: 'celebrate' }, () => {
          setRound(r => r + 1)
          nextRound()
        }, null, { minMs: 1400, maxMs: 6000, scheduler: timers, isActive: () => activeRef.current })
      }
    } else {
      // Wrong — speak the tapped word, then re-cue the instruction
      // (wrong-word speak can kill the pending instruction TTS fetch)
      speak(star.word, { rate: 0.85 })
      if (!missedRef.current) setWrongWords(prev => [...prev, currentWord])
      missedRef.current = true
      reactYaagvi('wrong', { attempt: wrongWords.length + 1 })
      setFeedback({ type: 'wrong', msg: `That says "${star.word}" — keep looking for "${currentWord}"!` })
      setShaking(prev => new Set([...prev, star.id]))
      track(() => {
        if (!activeRef.current) return
        setShaking(prev => { const n = new Set(prev); n.delete(star.id); return n })
        setFeedback(null)
        lockedRef.current = false
        speak(`Find the word: ${currentWord}`, { mood: 'instruct' })
      }, 1200)
    }
  }, [currentWord, score, round, totalRounds, wrongWords, speak, nextRound, complete, profileName, setLevel, reactYaagvi, timers, track, clearAll])

  if (phase === 'sentences') {
    return (
      <SentenceMatchPhase
        theme={theme}
        speak={speak}
        onComplete={complete}
        onBack={leave}
        hidden={hidden}
        progress={progress} onUpdateProgress={onUpdateProgress}
      />
    )
  }

  if (phase === 'done') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6"
        style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
        <motion.div initial={reduced ? false : { opacity: 0, transform: 'scale(.95)' }} animate={{ opacity: 1, transform: 'scale(1)' }} transition={{ duration: .25 }} className="text-center">
          <div className="text-8xl mb-4">🌟</div>
          <h2 className="font-bubble text-4xl shimmer-text mb-2">Word Wizard!</h2>
          <p className="font-round text-xl mb-6" style={{ color: theme.text }}>
            You caught <span className="font-bold text-yellow-500">{score}</span> tricky words!
          </p>
          <p className="font-round text-sm mb-4" style={{ color: theme.text }}>With a grown-up, look for one of these words in a book.</p>
          <motion.button whileTap={{ scale: 0.9 }} onClick={leave}
            className="bubble-btn px-8 py-4 text-xl"
            style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
            Back to Home 🏠
          </motion.button>
        </motion.div>
      </div>
    )
  }

  return (
    <div data-testid="star-catch" className={`star-catch flex flex-col pb-5${hidden ? ' is-hidden' : ''}`} style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-2 pb-2">
        <motion.button whileTap={{ scale: 0.9 }} onClick={leave} aria-label="Back to adventure"
          className="w-11 h-11 rounded-full flex items-center justify-center shadow"
          style={{ background: theme.card, color: theme.text }}>←</motion.button>
        <div className="text-center">
          <p className="font-round text-xs font-bold opacity-60" style={{ color: theme.text }}>
            Round {round}/{totalRounds}
          </p>
        </div>
        <div className="flex items-center gap-1 px-3 py-1.5 rounded-full"
          style={{ background: theme.primary + '20' }}>
          <span className="text-base">⭐</span>
          <span className="font-bubble text-base" style={{ color: theme.primary }}>{score}</span>
        </div>
      </div>

      <div className="px-4">
        <StarCatchSky caught={score} reaction={yaagviReaction} />
      </div>

      {/* Target word card */}
      <div
        className="word-prompt rounded-3xl p-3 text-center shadow-sm"
        style={{ background: '#fffaf0', color: '#27364d' }}
      >
        <div className="flex items-center justify-center gap-2 mb-1">
          <p className="font-round text-sm">Match the word. Light your sky.</p>
          {setLevel > 1 && (
            <span className="bg-violet-100 rounded-full px-2 py-0.5 font-bubble text-violet-900 text-xs leading-none">
              Lv.{setLevel}
            </span>
          )}
        </div>
        <div className="flex items-center justify-center gap-4">
        <QuestionFreshness moduleId="tricky" ids={shuffledWords.slice(0,totalRounds)} progress={progress}/>
        <p className="font-bubble tracking-wider" style={{ fontSize: currentWord.length > 6 ? 32 : 38 }}>{currentWord}</p>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => speak(currentWord, { rate: 0.7 })}
          className="min-h-11 bg-amber-100 rounded-full px-3 font-round text-sm"
          aria-label="Hear the word"
        >
          🔊 Hear
        </motion.button>
        </div>
      </div>

      {/* 2×2 star grid — large tap targets, readable words */}
      <div className="flex-1 flex items-center justify-center px-4 mt-3 pb-4">
        <div className="grid grid-cols-2 gap-3 w-full" style={{ maxWidth: 400 }}>
          {stars.map((star) => {
            const isCaught  = caught.has(star.id)
            const isShaking = shaking.has(star.id)
            const fontSize  = star.word.length > 6 ? 16 : star.word.length > 4 ? 20 : 26

            return (
              <motion.button
                key={`${round}-${star.id}`}
                data-companion-answer={star.isTarget ? 'correct' : 'wrong'}
                disabled={feedback !== null}
                className={`word-choice rounded-3xl flex flex-col items-center justify-center shadow-md${isCaught ? ' is-caught' : ''}`}
                style={{
                  background: `linear-gradient(140deg, #fffdf5, ${star.color}55)`,
                  border: `3px solid rgba(255,255,255,0.9)`,
                  boxShadow: isShaking
                    ? `0 0 0 4px #EF4444, 0 4px 20px ${star.color}80`
                    : `0 4px 20px ${star.color}80`,
                  cursor: isCaught ? 'default' : 'pointer',
                  transition: 'box-shadow 0.15s',
                }}
                onClick={() => handleStarClick(star)}
              >
                <svg viewBox="0 0 30 30" className="word-choice-star" style={{ color: '#b57a24' }} aria-hidden="true"><path d="M15 2 19 10 28 11 21 18 23 27 15 22 7 27 9 18 2 11 11 10Z"/></svg>
                <span className="font-bubble text-center mt-1 px-2 leading-tight"
                  style={{ fontSize, wordBreak: 'break-word' }}>
                  {star.word}
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>

      <div className="px-4"><p role="status" className="star-catch-feedback" data-kind={feedback?.type}>{feedback?.msg || 'Listen, look, then choose. Take your time.'}</p></div>
    </div>
  )
}
