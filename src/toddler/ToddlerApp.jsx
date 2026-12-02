import { applyCollectionAction } from '../utils/collectionAdventure.js'
import TinyPicnic, { TinyHome } from './TinyPicnic.jsx'
import YaagviCharacter from '../components/YaagviCharacter'
import React, { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import confetti from '../lib/celebrate.js'
import { useProgress } from '../hooks/useProgress'
import JarvisOrb from '../components/JarvisOrb'
import ScreenEnter from '../components/ScreenEnter'
import RetentionPanel from '../components/RetentionWidgets'
import MoodCheckIn from '../components/MoodCheckIn'
import ParentZone from '../components/ParentZone'
import ModuleArrival from '../components/ModuleArrival'
import AdventureModuleFrame from '../components/AdventureModuleFrame'
import LivingAdventure from '../components/LivingAdventure'
import { TreasureChestReward, TreasureShelf } from '../components/TreasureCollection'
import OneDailyJourney from '../components/OneDailyJourney'
import NeverFinishedAdventure from '../components/NeverFinishedAdventure'
import WonderWorld from '../components/WonderWorld'
import { formatLocalDate } from '../utils/date.js'
import { grantWonderSeed } from '../utils/wonderWorld.js'
import { sendAutoDigest } from '../utils/weeklyDigest.js'
import { useSpeech } from '../hooks/useSpeech'
import { VoiceContext } from '../contexts/VoiceContext'
import ActivityLibrary from '../components/ActivityLibrary.jsx'
import ActivityReady from '../components/ActivityReady.jsx'
import { useFirstSessionFunnel } from '../hooks/useFirstSessionFunnel.js'
import { trackActivityComplete, trackEvent, trackRetentionOpen } from '../utils/analytics.js'
import { recordActivationTelemetry, recordRetentionOpen } from '../utils/retentionTelemetry.js'
import { dailySeedFor, seededShuffle, getToddlerLevel, getToddlerSessionSize } from '../utils/seededRandom'
import { speakThenAdvance } from '../utils/speechAdvance'
import { buildTinySession, pickNextTinyGame, TINY_COLOURS, TINY_GAME_IDS, TINY_PICTURES } from './tinyGameContent.js'
import { recordAdaptiveSession } from '../utils/adaptiveLearning.js'
import { claimTreasureReward, equipTreasureReward } from '../utils/treasureRewards.js'
import { stopAllSpeech } from '../lib/speechController.js'
import HighFiveDelivery from '../components/HighFiveDelivery.jsx'
import BloomAdventureHome from '../components/BloomAdventureHome.jsx'
import BloomQuizShow from '../components/BloomQuizShow.jsx'
import RetentionSetup from '../components/RetentionSetup.jsx'
import { hasCompletedFirstMission } from '../utils/returnReminder.js'
import { getStarterPathCompletion, getStarterPathState } from '../utils/starterPath.js'
import ToddlerChoiceAdventure from '../components/ToddlerChoiceAdventure.jsx'
import { recordInterestComplete, recordInterestExit, recordInterestStart } from '../utils/childInterest.js'
import { consumeReturnDeepLinkTarget, getReturnDeepLinkTarget } from '../utils/returnDeepLink.js'
import { getFoundationDailyPath } from '../utils/foundationRecommendations.js'
import WonderWhy from '../modules/WonderWhy.jsx'
import AvatarWorkshop, { AvatarWorkshopButton } from '../components/AvatarWorkshop.jsx'
import { awardBloomCoin, canEarnBloomCoin } from '../utils/avatarWorkshop.js'

// ── Toddler themes (3–4 year olds) ───────────────────────────────────────────
const TODDLER_THEMES = {
  jj: {
    name: 'Sunny',
    emoji: '☀️',
    bg: 'linear-gradient(160deg, #FF6B35 0%, #FFD93D 60%, #FF8E53 100%)',
    card: 'rgba(255,255,255,0.22)',
    primary: '#FF6B35',
    glow: '#FFD93D',
    particles: ['🌈', '⭐', '🎵', '🎶', '🌟'],
    tagline: 'Every day is a sunshine day!',
  },
  cloudy: {
    name: 'Cloudy',
    emoji: '⛅',
    bg: 'linear-gradient(160deg, #00B4FF 0%, #7DD8FF 60%, #00D4AA 100%)',
    card: 'rgba(255,255,255,0.22)',
    primary: '#00B4FF',
    glow: '#7DD8FF',
    particles: ['⛅', '⭐', '🌈', '🌤️', '✨'],
    tagline: 'Let\'s explore and play!',
  },
  bubbles: {
    name: 'Bubbles',
    emoji: '🐠',
    bg: 'linear-gradient(160deg, #1B4FBA 0%, #4A90D9 60%, #00C9A7 100%)',
    card: 'rgba(255,255,255,0.22)',
    primary: '#1B4FBA',
    glow: '#4A90D9',
    particles: ['🐠', '🌊', '⭐', '🐚', '💧'],
    tagline: 'Splash into learning!',
  },
  bingo: {
    name: 'Pip',
    emoji: '🟠',
    bg: 'linear-gradient(160deg, #FF8C42 0%, #FFD166 60%, #FF6B9D 100%)',
    card: 'rgba(255,255,255,0.22)',
    primary: '#FF8C42',
    glow: '#FFD166',
    particles: ['🎨', '⭐', '🌸', '🎀', '🌈'],
    tagline: 'Learning is the best adventure!',
  },
}

// ── Module registry (build out incrementally) ─────────────────────────────────
const TODDLER_MODULES = [
  { id: 'colours',    label: 'Colours',     emoji: '🎨', desc: 'Learn colours!',    bg: '#FF6B9D', comingSoon: false },
  { id: 'shapes',     label: 'Shapes',      emoji: '🔷', desc: 'Find the shapes!',  bg: '#8B00FF', comingSoon: false },
  { id: 'numbers',    label: '1 2 3',       emoji: '🔢', desc: 'Count with me!',    bg: '#00B4FF', comingSoon: false },
  { id: 'animals',    label: 'Animals',     emoji: '🐘', desc: 'Animal sounds!',    bg: '#22C55E', comingSoon: false },
  { id: 'fruits',     label: 'Fruits',      emoji: '🍎', desc: 'Name the fruits!',  bg: '#FF9A3C', comingSoon: false },
  { id: 'bodyparts',  label: 'My Body',     emoji: '🖐️', desc: 'Head to toe!',     bg: '#E879F9', comingSoon: false },
  { id: 'alphabet',   label: 'A B C',       emoji: '🔤', desc: 'Learn letters!',    bg: '#F59E0B', comingSoon: false },
  { id: 'quizshow',   label: 'Big Quiz',    emoji: '🎤', desc: 'Take the contestant seat!', bg: '#7C3AED', comingSoon: false },
]

// ── Session helper: daily + play-count seeded subset so repeat plays differ
// and sessions grow a little longer as a child plays a module more (growth signal).
function makeSession(pool, moduleId, played = 0) {
  const level = getToddlerLevel(played)
  const n = getToddlerSessionSize(level, pool.length)
  const seed = dailySeedFor(`toddler-${moduleId}`) + played * 131
  return seededShuffle(pool, seed).slice(0, n).map((q, i) => ({
    ...q,
    options: seededShuffle(q.options, seed + (i + 1) * 991),
  }))
}

// ── Fruits game data ──────────────────────────────────────────────────────────
const FRUIT_QUESTIONS = [
  { emoji: '🍎', fruit: 'Apple',       options: ['Apple', 'Banana', 'Orange'] },
  { emoji: '🍌', fruit: 'Banana',      options: ['Apple', 'Banana', 'Grapes'] },
  { emoji: '🍊', fruit: 'Orange',      options: ['Mango', 'Orange', 'Lemon'] },
  { emoji: '🍇', fruit: 'Grapes',      options: ['Grapes', 'Apple', 'Strawberry'] },
  { emoji: '🍓', fruit: 'Strawberry',  options: ['Cherry', 'Strawberry', 'Watermelon'] },
  { emoji: '🍉', fruit: 'Watermelon',  options: ['Watermelon', 'Melon', 'Apple'] },
  { emoji: '🥭', fruit: 'Mango',       options: ['Mango', 'Orange', 'Banana'] },
  { emoji: '🍒', fruit: 'Cherry',      options: ['Cherry', 'Strawberry', 'Grapes'] },
  { emoji: '🍋', fruit: 'Lemon',       options: ['Lemon', 'Orange', 'Mango'] },
  { emoji: '🍍', fruit: 'Pineapple',   options: ['Pineapple', 'Banana', 'Lemon'] },
]

// ── Body parts game data ──────────────────────────────────────────────────────
const BODY_QUESTIONS = [
  { emoji: '👀', part: 'Eyes',   options: ['Eyes', 'Ears', 'Nose'] },
  { emoji: '👃', part: 'Nose',   options: ['Mouth', 'Nose', 'Ears'] },
  { emoji: '👂', part: 'Ears',   options: ['Eyes', 'Ears', 'Mouth'] },
  { emoji: '👄', part: 'Mouth',  options: ['Nose', 'Mouth', 'Hands'] },
  { emoji: '🖐️', part: 'Hands',  options: ['Hands', 'Feet', 'Ears'] },
  { emoji: '🦶', part: 'Feet',   options: ['Hands', 'Feet', 'Nose'] },
  { emoji: '🦷', part: 'Teeth',  options: ['Teeth', 'Mouth', 'Nose'] },
  { emoji: '🦵', part: 'Legs',   options: ['Legs', 'Hands', 'Eyes'] },
]

// ── Avatar selector ───────────────────────────────────────────────────────────
function todayStamp() {
  return formatLocalDate()
}

function getToddlerDailyPath(progress = {}) {
  const today = todayStamp()
  const assigned = getFoundationDailyPath(progress, 'toddler', { date: today }).modules
  const steps = assigned
    .map(item => TODDLER_MODULES.find(module => module.id === item.id))
    .filter(Boolean)
    .map(module => ({
    module,
    done: progress[module.id]?.lastPlayedDate === today,
  }))

  return {
    steps,
    next: steps.find(step => !step.done) || steps[steps.length - 1],
    doneCount: steps.filter(step => step.done).length,
  }
}

function ToddlerAvatarSelector({ onSelect }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'linear-gradient(160deg, #1a0533 0%, #2d0a5e 50%, #0a1a3d 100%)' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8">
        <div className="text-6xl mb-3">🧸</div>
        <h1 className="font-bubble text-white text-3xl" style={{ textShadow: '0 0 30px rgba(255,215,0,0.8)' }}>
          Pick your buddy!
        </h1>
      </motion.div>

      <div className="grid grid-cols-2 gap-5 w-full max-w-sm">
        {Object.entries(TODDLER_THEMES).map(([key, theme], idx) => (
          <motion.button
            key={key}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1, type: 'spring', stiffness: 300 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onSelect(key)}
            className="flex flex-col items-center gap-3 p-5 rounded-3xl"
            style={{ background: theme.bg, boxShadow: `0 8px 24px ${theme.primary}60`, border: '3px solid rgba(255,255,255,0.3)' }}
          >
            <span className="text-6xl">{theme.emoji}</span>
            <span className="font-bubble text-white text-lg drop-shadow">{theme.name}</span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

// ── Coming Soon placeholder ───────────────────────────────────────────────────
function ComingSoonModule({ theme, onBack }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: theme.bg }}>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
        className="text-center">
        <div className="text-8xl mb-6">🚧</div>
        <h2 className="font-bubble text-white text-3xl mb-3">Coming Soon!</h2>
        <p className="font-round text-white/80 text-base mb-8">We're building this for you!</p>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack}
          className="px-8 py-4 rounded-3xl font-bubble text-white text-xl"
          style={{ background: 'rgba(255,255,255,0.25)', border: '3px solid rgba(255,255,255,0.5)' }}>
          ← Go Back
        </motion.button>
      </motion.div>
    </div>
  )
}

// ── Colours module ────────────────────────────────────────────────────────────
const COLOUR_QUESTIONS = [
  { colour: 'Red',    hex: '#EF4444', emoji: '🍎', options: ['Red', 'Blue', 'Green'] },
  { colour: 'Blue',   hex: '#3B82F6', emoji: '🫐', options: ['Yellow', 'Blue', 'Pink'] },
  { colour: 'Yellow', hex: '#EAB308', emoji: '🌻', options: ['Yellow', 'Purple', 'Red'] },
  { colour: 'Green',  hex: '#22C55E', emoji: '🐸', options: ['Orange', 'Green', 'Blue'] },
  { colour: 'Pink',   hex: '#EC4899', emoji: '🌸', options: ['Pink', 'Green', 'Yellow'] },
  { colour: 'Orange', hex: '#F97316', emoji: '🥕', options: ['Orange', 'Red', 'Yellow'] },
  { colour: 'Purple', hex: '#8B5CF6', emoji: '🍆', options: ['Purple', 'Pink', 'Blue'] },
  { colour: 'Brown',  hex: '#92400E', emoji: '🐻', options: ['Brown', 'Orange', 'Black'] },
  { colour: 'Black',  hex: '#1F2937', emoji: '🐧', options: ['Black', 'Brown', 'Blue'] },
  { colour: 'White',  hex: '#F9FAFB', emoji: '☁️', options: ['White', 'Yellow', 'Pink'] },
]

function ColoursModule({ theme, onDone, onBack, played }) {
  const [questions] = useState(() => makeSession(COLOUR_QUESTIONS, 'colours', played))
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const current = questions[q]
  const { speak } = useSpeech()
  const spokenQ = useRef(-1)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const timersRef = useRef([])

  useEffect(() => () => { timersRef.current.forEach(clearTimeout); timersRef.current = [] }, [])

  useEffect(() => {
    speak(`Let's learn colours! Look at each colour and tap the right answer!`, { mood: 'instruct', rate: 0.8 })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (spokenQ.current === q) return
    spokenQ.current = q
    speak(`What colour is this?`, { mood: 'question', rate: 0.8, queue: true })
  }, [q, speak])

  const handleAnswer = (answer) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    const correct = answer === current.colour
    const nextScore = score + (correct ? 1 : 0)
    if (correct) {
      setScore(nextScore)
      confetti({ particleCount: 60, spread: 80, origin: { x: 0.5, y: 0.4 } })
    }
    setFeedback(correct ? 'correct' : 'wrong')
    const feedbackText = correct
      ? `Yes! That is ${current.colour}! Amazing!`
      : `This colour is ${current.colour}. Keep going!`
    speakThenAdvance(speak, feedbackText, { mood: correct ? 'celebrate' : 'instruct', rate: 0.8 }, () => {
      setFeedback(null)
      if (q + 1 >= questions.length) {
        completedRef.current = true
        onDone(nextScore)
      } else {
        setQ(v => v + 1)
        lockedRef.current = false
      }
    }, timersRef)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ background: theme.bg }}>
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack}
        className="absolute top-safe left-4 mt-3 font-round text-white/70 text-sm">
        ← Back
      </motion.button>
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4"
          style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}>
          <span>🎯</span>
          <p className="font-round text-white text-sm font-bold">Look at the colour — tap the right name!</p>
        </div>
        <div className="text-8xl mb-4">{current.emoji}</div>
        <p className="font-bubble text-white text-2xl">What colour is this?</p>
        <div className="w-24 h-24 rounded-full mx-auto mt-4 shadow-2xl border-4 border-white/50"
          style={{ background: current.hex }} />
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        {current.options.map(opt => (
          <motion.button key={opt} data-companion-answer={opt === current.colour ? 'correct' : 'wrong'} whileTap={{ scale: 0.85 }} onClick={() => handleAnswer(opt)}
            className="py-4 rounded-2xl font-bubble text-white text-lg shadow-lg"
            style={{
              background: feedback === 'correct' && opt === current.colour
                ? '#22C55E'
                : feedback === 'wrong' && opt === current.colour
                  ? '#22C55E'
                  : 'rgba(255,255,255,0.25)',
              border: '3px solid rgba(255,255,255,0.4)',
            }}>
            {opt}
          </motion.button>
        ))}
      </div>
      <p className="font-round text-white/70 text-sm mt-8">
        {q + 1} / {questions.length}
      </p>
    </div>
  )
}

// ── Shapes module ─────────────────────────────────────────────────────────────
const SHAPE_QUESTIONS = [
  { shape: 'Circle',   svg: <circle cx="50" cy="50" r="40" />,                                     options: ['Circle', 'Square', 'Triangle'] },
  { shape: 'Square',   svg: <rect x="10" y="10" width="80" height="80" />,                         options: ['Triangle', 'Square', 'Circle'] },
  { shape: 'Triangle', svg: <polygon points="50,10 90,90 10,90" />,                                options: ['Square', 'Triangle', 'Star']   },
  { shape: 'Star',     svg: <polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" />, options: ['Star', 'Circle', 'Square'] },
  { shape: 'Heart',    svg: <path d="M50,80 C10,50 10,10 50,30 C90,10 90,50 50,80Z" />,            options: ['Heart', 'Star', 'Triangle']    },
  { shape: 'Oval',     svg: <ellipse cx="50" cy="50" rx="42" ry="28" />,                           options: ['Oval', 'Circle', 'Square']     },
  { shape: 'Diamond',  svg: <polygon points="50,5 90,50 50,95 10,50" />,                           options: ['Diamond', 'Triangle', 'Star']  },
  { shape: 'Rectangle', svg: <rect x="8" y="25" width="84" height="50" />,                         options: ['Rectangle', 'Square', 'Oval']  },
]

function ShapesModule({ theme, onDone, onBack, played }) {
  const [questions] = useState(() => makeSession(SHAPE_QUESTIONS, 'shapes', played))
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const current = questions[q]
  const { speak } = useSpeech()
  const spokenQ = useRef(-1)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const timersRef = useRef([])

  useEffect(() => () => { timersRef.current.forEach(clearTimeout); timersRef.current = [] }, [])

  useEffect(() => {
    speak(`Let's learn shapes! Look at each shape and tap its name!`, { mood: 'instruct', rate: 0.8 })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (spokenQ.current === q) return
    spokenQ.current = q
    speak(`What shape is this?`, { mood: 'question', rate: 0.8, queue: true })
  }, [q, speak])

  const handleAnswer = (answer) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    const correct = answer === current.shape
    const nextScore = score + (correct ? 1 : 0)
    if (correct) {
      setScore(nextScore)
      confetti({ particleCount: 60, spread: 80, origin: { x: 0.5, y: 0.4 } })
    }
    setFeedback(correct ? 'correct' : 'wrong')
    const feedbackText = correct
      ? `Yes! It is a ${current.shape}! Well done!`
      : `This is a ${current.shape}. Let's look at the next one!`
    speakThenAdvance(speak, feedbackText, { mood: correct ? 'celebrate' : 'instruct', rate: 0.8 }, () => {
      setFeedback(null)
      if (q + 1 >= questions.length) {
        completedRef.current = true
        onDone(nextScore)
      } else {
        setQ(v => v + 1)
        lockedRef.current = false
      }
    }, timersRef)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ background: theme.bg }}>
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack}
        className="absolute top-safe left-4 mt-3 font-round text-white/70 text-sm">
        ← Back
      </motion.button>
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4"
          style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}>
          <span>🎯</span>
          <p className="font-round text-white text-sm font-bold">Look at the shape — tap its name!</p>
        </div>
        <p className="font-bubble text-white text-2xl mb-6">What shape is this?</p>
        <svg viewBox="0 0 100 100" className="w-40 h-40 mx-auto" fill="white" opacity="0.9">
          {current.svg}
        </svg>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        {current.options.map(opt => (
          <motion.button key={opt} data-companion-answer={opt === current.shape ? 'correct' : 'wrong'} whileTap={{ scale: 0.85 }} onClick={() => handleAnswer(opt)}
            className="py-4 rounded-2xl font-bubble text-white text-base shadow-lg"
            style={{
              background: feedback && opt === current.shape ? '#22C55E' : 'rgba(255,255,255,0.25)',
              border: '3px solid rgba(255,255,255,0.4)',
            }}>
            {opt}
          </motion.button>
        ))}
      </div>
      <p className="font-round text-white/70 text-sm mt-8">{q + 1} / {questions.length}</p>
    </div>
  )
}

// ── Numbers module ────────────────────────────────────────────────────────────
const NUMBER_QUESTIONS = [
  { count: 1,  emoji: '🍎', options: [1, 2, 3] },
  { count: 2,  emoji: '🐧', options: [1, 2, 3] },
  { count: 3,  emoji: '🌟', options: [2, 3, 4] },
  { count: 4,  emoji: '🎈', options: [3, 4, 5] },
  { count: 5,  emoji: '🦋', options: [4, 5, 6] },
  { count: 6,  emoji: '🐞', options: [5, 6, 7] },
  { count: 7,  emoji: '🌼', options: [6, 7, 8] },
  { count: 8,  emoji: '🐠', options: [7, 8, 9] },
  { count: 9,  emoji: '⭐', options: [8, 9, 10] },
  { count: 10, emoji: '🎁', options: [8, 9, 10] },
]

function NumbersModule({ theme, onDone, onBack, played }) {
  const [questions] = useState(() => makeSession(NUMBER_QUESTIONS, 'numbers', played))
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const current = questions[q]
  const { speak } = useSpeech()
  const spokenQ = useRef(-1)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const timersRef = useRef([])

  useEffect(() => () => { timersRef.current.forEach(clearTimeout); timersRef.current = [] }, [])

  useEffect(() => {
    speak(`Let's count! Count the pictures carefully, then tap the right number!`, { mood: 'instruct', rate: 0.8 })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (spokenQ.current === q) return
    spokenQ.current = q
    speak(`Count the pictures. How many are there?`, { mood: 'question', rate: 0.8, queue: true })
  }, [q, speak])

  const handleAnswer = (answer) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    const correct = answer === current.count
    const nextScore = score + (correct ? 1 : 0)
    if (correct) {
      setScore(nextScore)
      confetti({ particleCount: 80, spread: 100, origin: { x: 0.5, y: 0.4 } })
    }
    setFeedback(correct ? 'correct' : 'wrong')
    const feedbackText = correct
      ? `Yes! There are ${current.count}! Brilliant!`
      : `There are ${current.count}. Let's count the next one together!`
    speakThenAdvance(speak, feedbackText, { mood: correct ? 'celebrate' : 'instruct', rate: 0.8 }, () => {
      setFeedback(null)
      if (q + 1 >= questions.length) {
        completedRef.current = true
        onDone(nextScore)
      } else {
        setQ(v => v + 1)
        lockedRef.current = false
      }
    }, timersRef)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ background: theme.bg }}>
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack}
        className="absolute top-safe left-4 mt-3 font-round text-white/70 text-sm">
        ← Back
      </motion.button>
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4"
          style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}>
          <span>🎯</span>
          <p className="font-round text-white text-sm font-bold">Count carefully — tap the right number!</p>
        </div>
        <p className="font-bubble text-white text-2xl mb-6">How many {current.emoji}?</p>
        <div className="flex flex-wrap justify-center gap-3 max-w-xs mx-auto mb-4">
          {Array.from({ length: current.count }).map((_, i) => (
            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ delay: i * 0.1, type: 'spring' }} className="text-5xl">
              {current.emoji}
            </motion.span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        {current.options.map(opt => (
          <motion.button key={opt} data-companion-answer={opt === current.count ? 'correct' : 'wrong'} whileTap={{ scale: 0.85 }} onClick={() => handleAnswer(opt)}
            className="py-5 rounded-2xl font-bubble text-white text-3xl shadow-lg"
            style={{
              background: feedback && opt === current.count ? '#22C55E' : 'rgba(255,255,255,0.25)',
              border: '3px solid rgba(255,255,255,0.4)',
            }}>
            {opt}
          </motion.button>
        ))}
      </div>
      <p className="font-round text-white/70 text-sm mt-8">{q + 1} / {questions.length}</p>
    </div>
  )
}

// ── Animals module ────────────────────────────────────────────────────────────
const ANIMAL_QUESTIONS = [
  { animal: 'Dog',      emoji: '🐶', sound: 'Woof!',   options: ['Dog', 'Cat', 'Cow']      },
  { animal: 'Cat',      emoji: '🐱', sound: 'Meow!',   options: ['Dog', 'Cat', 'Duck']     },
  { animal: 'Cow',      emoji: '🐮', sound: 'Moo!',    options: ['Cow', 'Pig', 'Sheep']    },
  { animal: 'Duck',     emoji: '🦆', sound: 'Quack!',  options: ['Frog', 'Duck', 'Bird']   },
  { animal: 'Elephant', emoji: '🐘', sound: 'Trumpet!', options: ['Elephant', 'Dog', 'Cat'] },
  { animal: 'Lion',     emoji: '🦁', sound: 'Roar!',   options: ['Lion', 'Cat', 'Dog']     },
  { animal: 'Sheep',    emoji: '🐑', sound: 'Baa!',    options: ['Sheep', 'Cow', 'Pig']    },
  { animal: 'Pig',      emoji: '🐷', sound: 'Oink!',   options: ['Pig', 'Sheep', 'Cow']    },
  { animal: 'Horse',    emoji: '🐴', sound: 'Neigh!',  options: ['Horse', 'Cow', 'Lion']   },
  { animal: 'Frog',     emoji: '🐸', sound: 'Ribbit!', options: ['Frog', 'Duck', 'Bird']   },
]

function AnimalsModule({ theme, onDone, onBack, played }) {
  const [questions] = useState(() => makeSession(ANIMAL_QUESTIONS, 'animals', played))
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const current = questions[q]
  const { speak } = useSpeech()
  const spokenQ = useRef(-1)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const timersRef = useRef([])

  useEffect(() => () => { timersRef.current.forEach(clearTimeout); timersRef.current = [] }, [])

  useEffect(() => {
    speak(`Let's learn animals! Listen to the sound each animal makes, then tap the right animal!`, { mood: 'instruct', rate: 0.8 })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (spokenQ.current === q) return
    spokenQ.current = q
    speak(`This animal says ${current.sound}. What animal is this?`, { mood: 'question', rate: 0.8, queue: true })
  }, [q, speak, current.sound])

  const handleAnswer = (answer) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    const correct = answer === current.animal
    const nextScore = score + (correct ? 1 : 0)
    if (correct) {
      setScore(nextScore)
      confetti({ particleCount: 60, spread: 80, origin: { x: 0.5, y: 0.4 } })
    }
    setFeedback(correct ? 'correct' : 'wrong')
    const feedbackText = correct
      ? `Yes! It is a ${current.animal}! Great job!`
      : `This is a ${current.animal}. Let's meet the next animal!`
    speakThenAdvance(speak, feedbackText, { mood: correct ? 'celebrate' : 'instruct', rate: 0.8 }, () => {
      setFeedback(null)
      if (q + 1 >= questions.length) {
        completedRef.current = true
        onDone(nextScore)
      } else {
        setQ(v => v + 1)
        lockedRef.current = false
      }
    }, timersRef)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ background: theme.bg }}>
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack}
        className="absolute top-safe left-4 mt-3 font-round text-white/70 text-sm">
        ← Back
      </motion.button>
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4"
          style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}>
          <span>🎯</span>
          <p className="font-round text-white text-sm font-bold">Listen to the sound — which animal is it?</p>
        </div>
        <motion.div className="text-9xl mb-4"
          animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity }}>
          {current.emoji}
        </motion.div>
        <p className="font-bubble text-white text-2xl">Says "{current.sound}"</p>
        <p className="font-round text-white/70 text-lg mt-1">What animal is this?</p>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        {current.options.map(opt => (
          <motion.button key={opt} data-companion-answer={opt === current.animal ? 'correct' : 'wrong'} whileTap={{ scale: 0.85 }} onClick={() => handleAnswer(opt)}
            className="py-4 rounded-2xl font-bubble text-white text-base shadow-lg"
            style={{
              background: feedback && opt === current.animal ? '#22C55E' : 'rgba(255,255,255,0.25)',
              border: '3px solid rgba(255,255,255,0.4)',
            }}>
            {opt}
          </motion.button>
        ))}
      </div>
      <p className="font-round text-white/70 text-sm mt-8">{q + 1} / {questions.length}</p>
    </div>
  )
}

// ── Fruits module ─────────────────────────────────────────────────────────────
function FruitsModule({ theme, onDone, onBack, played }) {
  const [questions] = useState(() => makeSession(FRUIT_QUESTIONS, 'fruits', played))
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const timersRef = useRef([])
  const spokenQ = useRef(-1)
  const { speak } = useSpeech()

  useEffect(() => () => timersRef.current.forEach(t => clearTimeout(t)), [])

  useEffect(() => {
    speak(`Let's learn fruits! Look at each fruit and tap its name!`, { mood: 'instruct', rate: 0.8 })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const current = questions[q]

  useEffect(() => {
    if (spokenQ.current === q) return
    spokenQ.current = q
    speak(`What fruit is this?`, { mood: 'question', rate: 0.8, queue: true })
  }, [q, speak])

  const handleAnswer = (answer) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    const correct = answer === current.fruit
    const nextScore = score + (correct ? 1 : 0)
    if (correct) {
      setScore(nextScore)
      confetti({ particleCount: 60, spread: 80, origin: { x: 0.5, y: 0.4 } })
    }
    setFeedback(correct ? 'correct' : 'wrong')
    const feedbackText = correct
      ? `Yes! That is a ${current.fruit}! Well done!`
      : `This is a ${current.fruit}. Keep going!`
    speakThenAdvance(speak, feedbackText, { mood: correct ? 'celebrate' : 'instruct', rate: 0.8 }, () => {
      setFeedback(null)
      if (q + 1 >= questions.length) {
        completedRef.current = true
        onDone(nextScore)
      } else {
        setQ(v => v + 1)
        lockedRef.current = false
      }
    }, timersRef)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: theme.bg }}>
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="absolute top-safe left-4 mt-3 font-round text-white/70 text-sm">← Back</motion.button>
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4"
          style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}>
          <span>🎯</span>
          <p className="font-round text-white text-sm font-bold">Look at the fruit — tap its name!</p>
        </div>
        <motion.div className="text-9xl mb-4" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }}>{current.emoji}</motion.div>
        <p className="font-bubble text-white text-2xl">What fruit is this?</p>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        {current.options.map(opt => (
          <motion.button key={opt} data-companion-answer={opt === current.fruit ? 'correct' : 'wrong'} whileTap={{ scale: 0.85 }} onClick={() => handleAnswer(opt)}
            className="py-4 rounded-2xl font-bubble text-white text-base shadow-lg"
            style={{ background: feedback && opt === current.fruit ? '#22C55E' : 'rgba(255,255,255,0.25)', border: '3px solid rgba(255,255,255,0.4)' }}>
            {opt}
          </motion.button>
        ))}
      </div>
      <p className="font-round text-white/70 text-sm mt-8">{q + 1} / {questions.length}</p>
    </div>
  )
}

// ── Body parts module ─────────────────────────────────────────────────────────
function BodyPartsModule({ theme, onDone, onBack, played }) {
  const [questions] = useState(() => makeSession(BODY_QUESTIONS, 'bodyparts', played))
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const timersRef = useRef([])
  const spokenQ = useRef(-1)
  const { speak } = useSpeech()

  useEffect(() => () => timersRef.current.forEach(t => clearTimeout(t)), [])

  useEffect(() => {
    speak(`Let's learn our body parts! Look at each picture and tap the right body part!`, { mood: 'instruct', rate: 0.8 })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const current = questions[q]

  useEffect(() => {
    if (spokenQ.current === q) return
    spokenQ.current = q
    speak(`What body part is this?`, { mood: 'question', rate: 0.8, queue: true })
  }, [q, speak])

  const handleAnswer = (answer) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    const correct = answer === current.part
    const nextScore = score + (correct ? 1 : 0)
    if (correct) {
      setScore(nextScore)
      confetti({ particleCount: 60, spread: 80, origin: { x: 0.5, y: 0.4 } })
    }
    setFeedback(correct ? 'correct' : 'wrong')
    const feedbackText = correct
      ? `Yes! ${current.part}! Fantastic!`
      : `These are ${current.part}. Here comes the next one!`
    speakThenAdvance(speak, feedbackText, { mood: correct ? 'celebrate' : 'instruct', rate: 0.8 }, () => {
      setFeedback(null)
      if (q + 1 >= questions.length) {
        completedRef.current = true
        onDone(nextScore)
      } else {
        setQ(v => v + 1)
        lockedRef.current = false
      }
    }, timersRef)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: theme.bg }}>
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="absolute top-safe left-4 mt-3 font-round text-white/70 text-sm">← Back</motion.button>
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4"
          style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}>
          <span>🎯</span>
          <p className="font-round text-white text-sm font-bold">Look at the picture — tap the body part!</p>
        </div>
        <motion.div className="text-9xl mb-4" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }}>{current.emoji}</motion.div>
        <p className="font-bubble text-white text-2xl">What body part is this?</p>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        {current.options.map(opt => (
          <motion.button key={opt} data-companion-answer={opt === current.part ? 'correct' : 'wrong'} whileTap={{ scale: 0.85 }} onClick={() => handleAnswer(opt)}
            className="py-4 rounded-2xl font-bubble text-white text-base shadow-lg"
            style={{ background: feedback && opt === current.part ? '#22C55E' : 'rgba(255,255,255,0.25)', border: '3px solid rgba(255,255,255,0.4)' }}>
            {opt}
          </motion.button>
        ))}
      </div>
      <p className="font-round text-white/70 text-sm mt-8">{q + 1} / {questions.length}</p>
    </div>
  )
}

// ── Alphabet module ───────────────────────────────────────────────────────────
// Letter recognition with pure phonics sounds (RWI-style "a says a as in apple")
const LETTER_QUESTIONS = [
  { letter: 'A', sound: 'a',  word: 'apple',    emoji: '🍎' },
  { letter: 'B', sound: 'b',  word: 'ball',     emoji: '⚽' },
  { letter: 'C', sound: 'c',  word: 'cat',      emoji: '🐱' },
  { letter: 'D', sound: 'd',  word: 'dog',      emoji: '🐶' },
  { letter: 'E', sound: 'e',  word: 'egg',      emoji: '🥚' },
  { letter: 'F', sound: 'f',  word: 'fish',     emoji: '🐟' },
  { letter: 'G', sound: 'g',  word: 'goat',     emoji: '🐐' },
  { letter: 'H', sound: 'h',  word: 'hat',      emoji: '🎩' },
  { letter: 'I', sound: 'i',  word: 'insect',   emoji: '🐞' },
  { letter: 'J', sound: 'j',  word: 'jam',      emoji: '🍓' },
  { letter: 'K', sound: 'k',  word: 'kite',     emoji: '🪁' },
  { letter: 'L', sound: 'l',  word: 'lion',     emoji: '🦁' },
  { letter: 'M', sound: 'm',  word: 'moon',     emoji: '🌙' },
  { letter: 'N', sound: 'n',  word: 'nest',     emoji: '🪺' },
  { letter: 'O', sound: 'o',  word: 'orange',   emoji: '🍊' },
  { letter: 'P', sound: 'p',  word: 'pig',      emoji: '🐷' },
  { letter: 'Q', sound: 'qu', word: 'queen',    emoji: '👑' },
  { letter: 'R', sound: 'r',  word: 'rainbow',  emoji: '🌈' },
  { letter: 'S', sound: 's',  word: 'sun',      emoji: '☀️' },
  { letter: 'T', sound: 't',  word: 'tree',     emoji: '🌳' },
  { letter: 'U', sound: 'u',  word: 'umbrella', emoji: '☂️' },
  { letter: 'V', sound: 'v',  word: 'van',      emoji: '🚐' },
  { letter: 'W', sound: 'w',  word: 'water',    emoji: '💧' },
  { letter: 'X', sound: 'x',  word: 'box',      emoji: '📦' },
  { letter: 'Y', sound: 'y',  word: 'yoyo',     emoji: '🪀' },
  { letter: 'Z', sound: 'z',  word: 'zebra',    emoji: '🦓' },
].map(l => ({ ...l, options: [] }))

function makeLetterSession(played = 0) {
  const level = getToddlerLevel(played)
  const n = getToddlerSessionSize(level, LETTER_QUESTIONS.length)
  const seed = dailySeedFor('toddler-alphabet') + played * 131
  const picked = seededShuffle(LETTER_QUESTIONS, seed).slice(0, n)
  return picked.map((q, i) => {
    const distractorSeed = seed + (i + 1) * 991
    const others = seededShuffle(LETTER_QUESTIONS.filter(l => l.letter !== q.letter), distractorSeed).slice(0, 2)
    return { ...q, options: seededShuffle([q.letter, ...others.map(o => o.letter)], distractorSeed + 17) }
  })
}

function AlphabetModule({ theme, onDone, onBack, played }) {
  const [questions] = useState(() => makeLetterSession(played))
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const timersRef = useRef([])
  const spokenQ = useRef(-1)
  const { speak } = useSpeech()

  useEffect(() => () => timersRef.current.forEach(t => clearTimeout(t)), [])

  useEffect(() => {
    speak(`Let's learn letters! Look at the big letter and tap its name!`, { mood: 'instruct', rate: 0.8 })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const current = questions[q]

  useEffect(() => {
    if (spokenQ.current === q) return
    spokenQ.current = q
    speak(`Which letter is this?`, { mood: 'question', rate: 0.8, queue: true })
  }, [q, speak])

  const handleAnswer = (answer) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    const correct = answer === current.letter
    const nextScore = score + (correct ? 1 : 0)
    if (correct) {
      setScore(nextScore)
      confetti({ particleCount: 60, spread: 80, origin: { x: 0.5, y: 0.4 } })
    }
    setFeedback(correct ? 'correct' : 'wrong')
    const feedbackText = correct
      ? `Yes! ${current.letter}! ${current.letter} is for ${current.word}! Wonderful!`
      : `This is the letter ${current.letter}. ${current.letter} is for ${current.word}!`
    speakThenAdvance(speak, feedbackText, { mood: correct ? 'celebrate' : 'instruct', rate: 0.8 }, () => {
      setFeedback(null)
      if (q + 1 >= questions.length) {
        completedRef.current = true
        onDone(nextScore)
      } else {
        setQ(v => v + 1)
        lockedRef.current = false
      }
    }, timersRef)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: theme.bg }}>
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="absolute top-safe left-4 mt-3 font-round text-white/70 text-sm">← Back</motion.button>
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4"
          style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}>
          <span>🎯</span>
          <p className="font-round text-white text-sm font-bold">Look at the big letter — tap its name!</p>
        </div>
        <motion.div
          key={current.letter}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="mx-auto mb-4 w-44 h-44 rounded-[36px] bg-white/95 shadow-2xl flex items-center justify-center"
        >
          <span className="font-bubble" style={{ fontSize: 84, color: theme.primary, lineHeight: 1 }}>
            {current.letter}{current.letter.toLowerCase()}
          </span>
        </motion.div>
        <p className="font-bubble text-white text-2xl">Which letter is this?</p>
        <p className="font-round text-white/70 text-base mt-1">{current.emoji} {current.letter.toLowerCase()} is for {current.word}</p>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        {current.options.map(opt => (
          <motion.button key={opt} data-companion-answer={opt === current.letter ? 'correct' : 'wrong'} whileTap={{ scale: 0.85 }} onClick={() => handleAnswer(opt)}
            className="py-4 rounded-2xl font-bubble text-white text-3xl shadow-lg"
            style={{ background: feedback && opt === current.letter ? '#22C55E' : 'rgba(255,255,255,0.25)', border: '3px solid rgba(255,255,255,0.4)' }}>
            {opt}
          </motion.button>
        ))}
      </div>
      <p className="font-round text-white/70 text-sm mt-8">{q + 1} / {questions.length}</p>
    </div>
  )
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function LegacyToddlerDashboard({ theme, profileId, profileName, progress, onNavigate, onSwitchProfiles, onParent }) {
  const totalStars = TODDLER_MODULES.reduce((acc, m) => acc + (progress[m.id]?.stars || 0), 0)
  const dailyPath = getToddlerDailyPath(progress)

  return (
    <div className="min-h-screen pb-32" style={{ background: theme.bg }}>
      {/* Floating particles */}
      {theme.particles.map((p, i) => (
        <motion.span key={i} className="fixed pointer-events-none select-none text-2xl"
          style={{ left: `${(i * 18 + 5) % 90}%`, bottom: '-5%', opacity: 0.3 }}
          animate={{ y: [0, -window.innerHeight - 50], opacity: [0.3, 0.6, 0] }}
          transition={{ duration: 5 + i * 1.2, repeat: Infinity, delay: i * 0.8 }}>
          {p}
        </motion.span>
      ))}

      {/* Header */}
      <div className="pt-safe px-4 pt-5 pb-3" style={{ background: 'rgba(0,0,0,0.2)' }}>
        {/* Row 1: emoji + name + stars */}
        <div className="flex items-center gap-3">
          <motion.div className="text-4xl shrink-0"
            animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            {theme.emoji}
          </motion.div>
          <div className="flex-1 min-w-0">
            <p className="font-bubble text-white text-xl drop-shadow leading-tight">Hi, {profileName}! 👋</p>
            <p className="font-round text-white/75 text-xs mt-0.5 truncate">{theme.tagline}</p>
          </div>
          <div className="flex items-center gap-1 bg-white/20 px-3 py-1.5 rounded-full shrink-0">
            <span className="text-yellow-300 text-base">⭐</span>
            <span className="font-bubble text-white text-base leading-none">{totalStars}</span>
          </div>
        </div>
        {/* Row 2: actions */}
        <div className="flex items-center gap-2 mt-2.5">
          {onSwitchProfiles && (
            <motion.button whileTap={{ scale: 0.9 }} onClick={onSwitchProfiles}
              className="rounded-full px-3 py-1.5 font-bubble text-xs text-[#2b1458] shadow"
              style={{ background: 'linear-gradient(135deg, #FFE45E, #FFB347, #FF5E7E)' }}>
              ↩ Switch
            </motion.button>
          )}
          {onParent && (
            <motion.button whileTap={{ scale: 0.9 }} onClick={onParent}
              className="rounded-full px-3 py-1.5 font-round text-xs text-white/60 border border-white/25 bg-white/10">
              🔒 Parent
            </motion.button>
          )}
        </div>
      </div>

      {/* Module grid — big buttons for toddlers */}
      <div className="px-4 pt-5">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="rounded-[30px] p-4 shadow-2xl"
          style={{ background: 'rgba(255,255,255,0.24)', border: '3px solid rgba(255,255,255,0.34)' }}
        >
          <p className="font-round text-white/75 text-xs font-black uppercase tracking-[0.18em]">Today's Play Path</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div>
              <p className="font-bubble text-white text-2xl leading-tight">Tap the big button</p>
              <p className="font-round text-white/75 text-sm font-bold mt-1">Two tiny games, then a star party.</p>
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => dailyPath.next?.module && onNavigate(dailyPath.next.module.id)}
              className="h-24 w-24 shrink-0 rounded-[28px] bg-white shadow-xl flex flex-col items-center justify-center"
            >
              <span className="text-5xl">{dailyPath.next?.module?.emoji || '▶'}</span>
              <span className="font-bubble text-xs" style={{ color: theme.primary }}>GO</span>
            </motion.button>
          </div>
          <div className="relative mt-4 grid grid-cols-2 gap-3">
            <div
              className="pointer-events-none absolute left-[24%] right-[24%] top-1/2 h-1 -translate-y-1/2 rounded-full opacity-80"
              style={{ background: 'repeating-linear-gradient(to right, rgba(255,255,255,0.78) 0 10px, transparent 10px 20px)' }}
            />
            {dailyPath.steps.map((step, idx) => (
              <motion.button
                key={step.module.id}
                whileTap={{ scale: 0.92 }}
                onClick={() => onNavigate(step.module.id)}
                className="relative rounded-[24px] p-3 text-left"
                style={{
                  background: step.done ? 'rgba(255,255,255,0.92)' : step.module.bg,
                  border: step.done ? '3px solid #22C55E' : '3px solid rgba(255,255,255,0.25)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{step.done ? '✅' : step.module.emoji}</span>
                  <span className="font-bubble rounded-full bg-white/24 px-2 py-0.5 text-white text-xs">{idx + 1}</span>
                </div>
                <span
                  className="font-bubble absolute right-3 top-12 rounded-full px-2 py-0.5 text-xs shadow-lg"
                  style={{ background: '#FDE68A', color: '#78350F' }}
                >
                  +5
                </span>
                <p className="font-bubble mt-2 text-base leading-tight" style={{ color: step.done ? theme.primary : 'white' }}>
                  {step.module.label}
                </p>
              </motion.button>
            ))}
          </div>
          <div className="mt-3 h-2 rounded-full bg-white/25 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${(dailyPath.doneCount / Math.max(dailyPath.steps.length, 1)) * 100}%` }}
            />
          </div>
        </motion.div>
      </div>

      <div className="px-4 pt-6">
        <p className="font-bubble text-white/80 text-sm uppercase tracking-widest mb-3">More games</p>
        <div className="grid grid-cols-2 gap-5">
        {TODDLER_MODULES.filter(m => {
          const dailyIds = new Set(dailyPath.steps.map(s => s.module.id))
          return !dailyIds.has(m.id)
        }).map((mod, idx) => (
          <motion.button
            key={mod.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.08, type: 'spring', stiffness: 280 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => onNavigate(mod.id)}
            className="relative flex flex-col items-center justify-center gap-3 py-7 rounded-3xl shadow-xl"
            style={{
              background: mod.comingSoon ? 'rgba(255,255,255,0.12)' : mod.bg,
              boxShadow: mod.comingSoon ? 'none' : `0 8px 24px ${mod.bg}80`,
              border: '3px solid rgba(255,255,255,0.25)',
              opacity: mod.comingSoon ? 0.5 : 1,
            }}
          >
            <span className="text-5xl">{mod.emoji}</span>
            <span className="font-bubble text-white text-lg drop-shadow leading-tight text-center px-2">
              {mod.label}
            </span>
            {mod.comingSoon && (
              <span className="absolute top-2 right-2 bg-white/20 rounded-full px-2 py-0.5 font-round text-white text-xs">
                Soon
              </span>
            )}
            {!mod.comingSoon && (progress[mod.id]?.stars || 0) > 0 && (
              <div className="absolute top-2 right-2 flex items-center gap-0.5">
                <span className="text-yellow-300 text-sm">⭐</span>
                <span className="font-round text-white text-xs">{progress[mod.id].stars}</span>
              </div>
            )}
          </motion.button>
        ))}
      </div>
    </div>

      <RetentionPanel
        ageGroup="toddler"
        theme={{
          ...theme,
          text: '#1F1147',
          accent: theme.glow,
          secondary: theme.glow,
        }}
        profileName={profileName}
        missionTitle="Tiny Daily Mission"
        missionSubtitle="Two short activities are enough for today."
        steps={dailyPath.steps.map(step => ({
          id: step.module.id,
          label: step.module.label,
          done: step.done,
        }))}
        nextLabel={dailyPath.next?.module?.label}
        onNavigate={onNavigate}
        roomScore={totalStars}
        stickersCount={(progress.stickers || []).length}
        dark
      />

      {/* ── PARENT ZONE CTA ───────────────────────────────────────────────────── */}
      {onParent && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          whileTap={{ scale: 0.95 }}
          onClick={onParent}
          className="mx-auto mt-6 flex w-[calc(100%-2rem)] max-w-6xl items-center gap-4 rounded-[24px] p-4"
          style={{
            background: `linear-gradient(135deg, ${theme.primary}18, ${theme.glow}18)`,
            border: `1.5px solid ${theme.primary}30`,
          }}
        >
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
            style={{ background: `${theme.primary}20` }}>
            👨‍👩‍👧
          </div>
          <div className="flex-1 text-left">
            <p className="font-bubble text-base leading-none" style={{ color: theme.textDark || '#1F1147' }}>Parent Zone</p>
            <p className="font-round text-xs mt-0.5 opacity-60" style={{ color: theme.textDark || '#1F1147' }}>
              Progress reports · Daily goals · Settings
            </p>
          </div>
          <span className="font-bold text-xl opacity-40" style={{ color: theme.textDark || '#1F1147' }}>›</span>
        </motion.button>
      )}

      <JarvisOrb
        assistantOverride={{
          name: 'Yaagvi',
          title: 'Play buddy',
          sample: 'Tap the big button and I will help you play one tiny game.',
          image: '/yaagvi-mascot-single.webp',
          imagePosition: 'center',
          emoji: '⭐',
        }}
        themeOverride={{
          ...theme,
          text: '#1F1147',
          secondary: theme.glow,
        }}
        profileName={profileName}
        progress={progress}
        prompts={[
          `Hi ${profileName || 'there'}. I am Yaagvi. Tap the big button and we can play together.`,
          'Let us do one tiny game first. I will cheer you on.',
          dailyPath.next?.module
            ? `Your next game is ${dailyPath.next.module.label}. Tap go when you are ready.`
            : 'You did your play path. Great job.',
          'If you need help, tap me again.',
        ]}
        profileId={profileId}
        tourId="toddler-v1"
        tourVideo="/tours/yaagvi-tour-3-4.mp4"
        tourSteps={[
          {
            title: 'Start with one tiny game',
            body: 'This world is made for quick taps, colours, shapes, numbers, animals, alphabet, and songs.',
            tip: 'For ages 3 to 4, keep sessions short and playful.',
          },
          {
            title: 'Follow the daily path',
            body: 'The big daily button shows the next simple activity, so your child does not need to choose from too many things.',
            tip: 'Tap the big button first.',
          },
          {
            title: 'I stay nearby',
            body: 'Tap Yaagvi anytime and I will say what to try next, using short child-friendly prompts.',
            tip: 'Mascot sound starts after a tap on Apple devices.',
          },
          {
            title: 'Celebrate small wins',
            body: 'Stars and cheerful feedback help your child feel successful after each tiny activity.',
            tip: 'One good activity is enough for a young child.',
          },
        ]}
      />
    </div>
  )
}

// ── Main toddler app ──────────────────────────────────────────────────────────
const TODDLER_MAP_POSITIONS = { colours:['17%','42%'], shapes:['35%','69%'], numbers:['49%','43%'], animals:['65%','68%'], fruits:['82%','42%'], bodyparts:['8%','70%'], alphabet:['91%','70%'], quizshow:['50%','86%'] }

export function ToddlerDashboard({ profileName, progress, onNavigate, onSwitchProfiles, onParent, onUpdateProgress, onWonderWorld }) {
  const totalStars=TODDLER_MODULES.reduce((sum,m)=>sum+(progress[m.id]?.stars||0),0), dailyPath=getToddlerDailyPath(progress)
  const nextId=dailyPath.next?.module?.id||dailyPath.steps[0]?.module?.id, nextModule=TODDLER_MODULES.find(m=>m.id===nextId)||TODDLER_MODULES[0]
  const [rewardTreasure,setRewardTreasure]=useState(null),[showShelf,setShowShelf]=useState(false),[showExploreMap,setShowExploreMap]=useState(false)
  const [showAvatarWorkshop,setShowAvatarWorkshop]=useState(false)
  const [exploreTab,setExploreTab]=useState('daily')
  const treasureCollection=progress.treasureCollection||{items:[],claims:{}},claimKey=`toddler:${formatLocalDate()}`,treasureClaimed=Boolean(treasureCollection.claims?.[claimKey])
  const claimTreasure=()=>{if(treasureClaimed||dailyPath.doneCount<2)return;const reward=claimTreasureReward(treasureCollection,{claimKey,source:'toddler-path'});if(!reward.claimed||!reward.item)return;onUpdateProgress?.({treasureCollection:reward.collection,wonderWorld:grantWonderSeed(progress.wonderWorld,`daily:${claimKey}`,'toddler-path')});setRewardTreasure(reward)}
  const equipTreasure=item=>onUpdateProgress?.({treasureCollection:equipTreasureReward(treasureCollection,item)})
  const updateTreasureCollection=nextCollection=>onUpdateProgress?.({treasureCollection:nextCollection})
  return <div className="min-h-screen bg-[#fff0d6] pb-16 text-[#3b1607]">
    <HighFiveDelivery progress={progress} profileName={profileName} ageGroup="toddler" onUpdateProgress={onUpdateProgress}/>
    <header className="pt-safe border-b-2 border-[#9a4b20]/15 bg-[#fff4dc] px-3 pb-3 shadow-sm sm:px-4"><div className="mx-auto flex max-w-6xl items-center gap-2 sm:gap-3"><div className="relative h-14 w-12 shrink-0 sm:h-20 sm:w-24"><YaagviCharacter state="wave" size="100%" style={{ height: '100%' }}/></div><div className="min-w-0 flex-1"><p className="truncate font-round text-[9px] font-black uppercase text-[#b44b20] sm:text-xs sm:tracking-[.15em]">Yaagvi’s little treasure hunt</p><h1 className="truncate font-bubble text-lg sm:text-3xl">Hi, {profileName}! 👋</h1><p className="hidden font-round text-sm font-bold text-[#8a5435] sm:block">Find two treasures, then celebrate.</p></div><div className="hidden rounded-xl bg-[#ffe29a] px-2 py-2 text-center sm:block sm:px-3"><p className="text-sm">⭐</p><p className="font-bubble text-lg leading-none">{totalStars}</p></div><AvatarWorkshopButton progress={progress} compact light onClick={()=>setShowAvatarWorkshop(true)}/>{onParent&&<button type="button" onClick={onParent} aria-label="Open Parent Zone" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#9a4b20]/20 bg-white/80 font-round text-xs font-black text-[#7a351b] sm:flex sm:w-auto sm:px-3">🔒 <span className="hidden sm:inline">Parents</span></button>}{onSwitchProfiles&&<button type="button" onClick={onSwitchProfiles} aria-label={`Switch from ${profileName} to another child`} className="min-h-10 shrink-0 rounded-xl bg-white px-2 font-bubble text-xs text-[#7a351b] shadow sm:px-3 sm:text-sm">⇄ <span className="hidden min-[390px]:inline">Switch</span></button>}</div></header>
    <BloomAdventureHome ageGroup="toddler" profileName={profileName} progress={progress} dailyNext={nextModule} dailySteps={dailyPath.steps} dailyDone={dailyPath.doneCount} dailyRequired={2} dailyClaimed={treasureClaimed} treasureCount={treasureCollection.items?.length||0} libraryOpen={showExploreMap} onNavigate={onNavigate} onUpdateProgress={onUpdateProgress} onClaimTreasure={claimTreasure} onToggleLibrary={()=>setShowExploreMap(value=>!value)} onOpenWorld={onWonderWorld} onOpenWonder={()=>onNavigate('wonderwhy','foundation-adventure')} onOpenTreasureRoom={()=>setShowShelf(true)}/>
    {showExploreMap&&<div className="mx-auto mt-4 grid max-w-6xl grid-cols-2 gap-2 px-4 sm:flex sm:overflow-x-auto">{[{id:'daily',label:"📍 Today's path"},{id:'story',label:'📖 Story adventure'},{id:'endless',label:'🧭 Endless mode'},{id:'map',label:'🗺️ Full map'}].map(t=><button key={t.id} onClick={()=>setExploreTab(t.id)} className="min-h-10 rounded-lg px-2 py-2 font-round text-[10px] font-black uppercase transition-colors sm:shrink-0 sm:rounded-full sm:px-4 sm:text-xs sm:tracking-wide" style={exploreTab===t.id?{background:'#ef3f83',color:'#fff'}:{background:'#fff',color:'#ef3f83',border:'1.5px solid #ef3f8340'}}>{t.label}</button>)}</div>}
    {showExploreMap&&exploreTab==='daily'&&<OneDailyJourney ageGroup="toddler" profileName={profileName} steps={dailyPath.steps} doneCount={dailyPath.doneCount} required={2} claimed={treasureClaimed} treasureCount={treasureCollection.items?.length||0} streak={progress.loginStreak||0} onPlayNext={()=>onNavigate(nextModule.id)} onClaimTreasure={claimTreasure} onOpenTreasureRoom={()=>setShowShelf(true)} onOpenWorld={onWonderWorld} exploreOpen={showExploreMap} onToggleExplore={()=>setShowExploreMap(value=>!value)}/>}
    {showExploreMap&&exploreTab==='story'&&<LivingAdventure ageGroup="toddler" profileName={profileName} progress={progress} onNavigate={onNavigate} onUpdateProgress={onUpdateProgress} onOpenWonderWorld={onWonderWorld}/>}
    {showExploreMap&&exploreTab==='endless'&&<NeverFinishedAdventure ageGroup="toddler" progress={progress} active={treasureClaimed} onNavigate={onNavigate} onUpdateProgress={onUpdateProgress}/>}
    {showExploreMap&&exploreTab==='map'&&<section className="mx-auto mt-5 max-w-6xl px-3 sm:px-5"><div className="relative min-h-[590px] overflow-hidden rounded-[34px] border-4 border-[#d58a46] bg-cover bg-center shadow-2xl sm:min-h-[650px]" style={{backgroundImage:'url(/treasure-map-bg.png)'}}><div className="absolute inset-0 bg-[#fff1cb]/15"/>
      <div className="absolute left-4 right-4 top-4 z-20 rounded-[24px] bg-[#fff8e8]/90 p-4 shadow-lg backdrop-blur-sm sm:left-7 sm:right-auto sm:w-[430px]"><p className="font-round text-xs font-black uppercase tracking-[.16em] text-[#b74818]">Start here</p><div className="mt-1 flex items-center gap-3"><span className="text-5xl">{nextModule.emoji}</span><div><h2 className="font-bubble text-2xl sm:text-3xl">Let’s find {nextModule.label}</h2><p className="font-round text-sm font-bold text-[#805033]">One tiny game. Yaagvi comes too!</p></div></div><motion.button whileTap={{scale:.94}} onClick={()=>onNavigate(nextModule.id)} className="mt-3 min-h-14 w-full rounded-2xl bg-gradient-to-r from-[#ff7b29] to-[#ef3f83] font-bubble text-xl text-white shadow-lg">PLAY →</motion.button></div>
      {TODDLER_MODULES.filter(m=>!m.comingSoon).map((mod,idx)=>{const [left,top]=TODDLER_MAP_POSITIONS[mod.id]||['50%','50%'],done=progress[mod.id]?.lastPlayedDate===todayStamp(),active=mod.id===nextId;return <motion.button key={mod.id} onClick={()=>onNavigate(mod.id)} whileTap={{scale:.9}} initial={{scale:0}} animate={{scale:1}} transition={{delay:.08*idx,type:'spring'}} className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{left,top}}><motion.div className={`grid h-20 w-20 place-items-center rounded-full border-4 text-4xl shadow-xl sm:h-24 sm:w-24 sm:text-5xl ${done?'border-[#2f9d67] bg-[#eaffd9]':active?'border-white bg-gradient-to-br from-[#ff792f] to-[#ee3f82] ring-8 ring-[#ffd35b]/65':'border-[#fff4d9] bg-[#fff8e8]'}`} animate={active?{scale:[1,1.08,1]}:{}} transition={{duration:1.6,repeat:Infinity}}>{done?'✅':mod.emoji}</motion.div><span className="mt-1 rounded-full bg-[#fff8e8]/95 px-3 py-1 font-bubble text-sm shadow-md">{mod.label}</span></motion.button>})}
    </div></section>}<div className="mx-auto mt-4 flex max-w-6xl justify-end gap-2 px-4">{onParent&&<button onClick={onParent} className="rounded-full bg-white/70 px-4 py-2 font-round text-xs font-bold">🔒 Grown-ups</button>}</div>
    <AnimatePresence>{rewardTreasure&&<TreasureChestReward item={rewardTreasure.item} duplicate={rewardTreasure.duplicate} weekly={rewardTreasure.weekly} ageGroup="toddler" onClose={()=>setRewardTreasure(null)}/>} {showShelf&&<TreasureShelf collection={treasureCollection} profileName={profileName} ageGroup="toddler" onEquip={equipTreasure} onCollectionChange={updateTreasureCollection} onClose={()=>setShowShelf(false)}/>} {showAvatarWorkshop&&<AvatarWorkshop progress={progress} profileName={profileName} ageGroup="toddler" onUpdateProgress={onUpdateProgress} onClose={()=>setShowAvatarWorkshop(false)}/>}</AnimatePresence>
  </div>
}

const COLOUR_SWATCHES = Object.fromEntries(COLOUR_QUESTIONS.map(question => [question.colour, question.hex]))
const SHAPE_GLYPHS = {
  Circle: '●', Square: '■', Triangle: '▲', Star: '★', Heart: '♥',
  Oval: '⬭', Diamond: '◆', Rectangle: '▬',
}

function CountingObjectScene({ question }) {
  const [counted, setCounted] = useState([])
  const [animateObject, setAnimateObject] = useState(false)
  const reduced = useReducedMotion()
  const toggleObject = index => {
    setCounted(current => current.includes(index)
      ? current.filter(item => item !== index)
      : [...current, index])
  }

  return (
    <div className="w-full" data-testid="toddler-counting-scene">
      <p className="mb-3 font-round text-xs font-black text-[#17637a]">{question.extra ? 'Count them all. The new one has a gold edge.' : 'Tap each picture as you count it.'}</p>
      <div className="mx-auto flex max-w-sm flex-wrap justify-center gap-2.5 [perspective:700px]">
        {Array.from({ length: question.count + (question.extra || 0) }, (_, index) => {
          const moved = counted.includes(index)
          const isNew = index >= question.count
          const countOrder = counted.indexOf(index) + 1
          return (
            <motion.button
              key={index}
              type="button"
              aria-label={`${moved ? 'Counted' : 'Count'} ${question.emoji} ${index + 1}`}
              aria-pressed={moved}
              onClick={event => { setAnimateObject(event.detail !== 0); toggleObject(index) }}
              animate={{ transform: moved && !reduced && animateObject ? 'translateY(-7px)' : 'none' }}
              transition={{ duration: reduced ? 0 : .16, ease: [.23, 1, .32, 1] }}
              data-new={isNew ? 'true' : undefined}
              className={`relative grid h-16 w-16 place-items-center rounded-2xl bg-white text-4xl ${isNew ? 'border-4 border-dashed border-[#f59e0b]' : 'border-2 border-[#76c9d8]'}`}
              style={{ boxShadow: moved ? '0 10px 0 #1686a0, 0 16px 24px rgba(20,91,110,.2)' : '0 7px 0 #83cbd8, 0 12px 20px rgba(20,91,110,.15)', transformStyle: 'preserve-3d' }}
            >
              {question.emoji}
              {moved && <span className="absolute -right-1.5 -top-1.5 grid h-7 w-7 place-items-center rounded-full bg-[#0f7890] font-bubble text-sm text-white shadow">{countOrder}</span>}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

const SHAPE_SVG = Object.fromEntries(SHAPE_QUESTIONS.map(question => [question.shape, question.svg]))

function PictureOption({ picture, word }) {
  return (
    <span className="flex flex-col items-center gap-1">
      <span className="text-5xl leading-none sm:text-6xl" aria-hidden="true">{picture}</span>
      <span className="text-sm sm:text-base">{word}</span>
    </span>
  )
}

// The question picture for a listening question: it shows what was said, not
// the answer, so the child has to listen and then find the matching picture.
function ListenCard({ icon, word }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-7xl leading-none" aria-hidden="true">{icon}</span>
      <span className="rounded-2xl bg-[#3b1607] px-5 py-2 font-bubble text-2xl text-white">{word}</span>
    </div>
  )
}

// Draws the picture above a question from its plain description in tinyGameContent.js.
function TinyVisual({ visual }) {
  if (visual.type === 'listen') return <ListenCard icon={visual.icon} word={visual.word} />
  if (visual.type === 'picture') return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-9xl leading-none" aria-hidden="true">{visual.picture}</span>
      {visual.caption && <span className="font-bubble text-xl text-[#85512f]">{visual.caption}</span>}
    </div>
  )
  if (visual.type === 'colour') return (
    <div className="flex flex-col items-center">
      <span className="text-6xl" aria-hidden="true">{visual.picture}</span>
      <span className="mt-3 h-24 w-24 rounded-full border-4 border-white shadow-xl" style={{ background: visual.hex }} />
    </div>
  )
  if (visual.type === 'shape') return (
    <div style={{ transform: `rotate(${visual.turn || 0}deg)` }} data-turn={visual.turn || 0}>
      <svg viewBox="0 0 100 100" className="h-36 w-36" fill={visual.fill}>{SHAPE_SVG[visual.shape]}</svg>
    </div>
  )
  if (visual.type === 'count') return <CountingObjectScene key={`${visual.emoji}-${visual.count}-${visual.extra || 0}`} question={visual} />
  if (visual.type === 'letter') return (
    <div className="flex flex-col items-center">
      <span className="font-bubble text-8xl text-[#7c3aed]">{visual.letter}{visual.letter.toLowerCase()}</span>
      {visual.picture && <span className="mt-2 text-4xl" aria-hidden="true">{visual.picture}</span>}
      {visual.caption && <span className="font-round text-sm font-black text-[#85512f]">{visual.caption}</span>}
    </div>
  )
  return null
}

function TinyOption({ optionStyle, option }) {
  if (optionStyle === 'picture') return <PictureOption picture={TINY_PICTURES[option]} word={option} />
  if (optionStyle === 'swatch') return <span className="flex flex-col items-center gap-1"><span className="h-10 w-10 rounded-full border-2 border-[#cbb894] shadow" style={{ background: TINY_COLOURS[option] }} /><span>{option}</span></span>
  if (optionStyle === 'shape') return <span className="flex flex-col items-center"><span className="text-4xl text-[#7c3aed]">{SHAPE_GLYPHS[option]}</span><span className="text-xs sm:text-base">{option}</span></span>
  if (optionStyle === 'letter') return <span className="text-3xl">{option}{String(option).toLowerCase()}</span>
  return <span className="text-3xl">{option}</span>
}

const TODDLER_CHOICE_GAMES = {
  colours: { title: 'Rainbow Garden', place: 'Rainbow Garden', instruction: 'Look at the colours, then choose.', background: 'linear-gradient(145deg,#f6dcd2,#eee3ed)' },
  shapes: { title: 'Shape Pond', place: 'Shape Pond', instruction: 'Look at the shapes, then choose.', background: 'linear-gradient(145deg,#d2e8ec,#e4edce)' },
  numbers: { title: 'Counting Falls', place: 'Counting Falls', instruction: 'Count or listen, then choose.', background: 'linear-gradient(145deg,#cde7ed,#ddeddf)' },
  animals: { title: 'Animal Jungle', place: 'Animal Jungle', instruction: 'Listen and think, then find the animal.', background: 'linear-gradient(145deg,#d5e7d2,#f0e8cb)' },
  fruits: { title: 'Fruit Orchard', place: 'Fruit Orchard', instruction: 'Listen and think, then pack the picnic.', background: 'linear-gradient(145deg,#f4dfbb,#e1eacd)' },
  bodyparts: { title: 'Wiggle Meadow', place: 'Wiggle Meadow', instruction: 'Listen, find it, then point to it on your body.', background: 'linear-gradient(145deg,#efdae2,#e4def0)' },
  alphabet: { title: 'Letter Tree', place: 'Letter Tree', instruction: 'Listen to the sound, then choose.', background: 'linear-gradient(145deg,#e2ddf0,#d5e9e4)' },
}

export function ToddlerChoiceModule({ moduleId, played = 0, onBack, onDone }) {
  const config = TODDLER_CHOICE_GAMES[moduleId]
  // A new session each play: different items, and from the fourth play new kinds of question.
  const [questions] = useState(() => buildTinySession(moduleId, played, dailySeedFor(`toddler-${moduleId}`)))
  return (
    <ToddlerChoiceAdventure
      {...config}
      moduleId={moduleId}
      questions={questions}
      level={questions[0]?.level || 1}
      answerOf={question => question.answer}
      optionsOf={question => question.options}
      promptOf={question => question.prompt}
      speechOf={question => question.speech}
      hintOf={question => question.hint}
      correctSpeechOf={question => question.correctSpeech}
      renderVisual={question => <TinyVisual visual={question.visual} />}
      renderOption={(option, question) => <TinyOption optionStyle={question.optionStyle} option={option} />}
      onBack={onBack}
      onDone={onDone}
    />
  )
}

export default function ToddlerApp({ profileId, profileName, profileAgeGroup, onSwitchProfiles, parentPin, verifyParentPin, onUpdateProfile, onLogout, guardianEmail, onUpdateGuardian, classroomMode }) {
  const { progress, update, ready: progressReady, logSession, resetProgress, addSticker } = useProgress(profileId)
  const todayKey = todayStamp()
  const moodLog = progress.moodLog || []
  const moodLoggedToday = moodLog.some(entry => entry.date === todayKey)
  const [returnTarget] = useState(() => getReturnDeepLinkTarget('toddler', window.location.search, profileId))
  useEffect(() => { if (returnTarget) consumeReturnDeepLinkTarget('toddler', profileId) }, [returnTarget, profileId])
  const [screen, setScreen] = useState(returnTarget || 'home')
  const { activityTapped, activityStarted } = useFirstSessionFunnel({ profileId, ageGroup: 'toddler', progress, ready: progressReady, update, homeVisible: screen === 'home', classroomMode })
  const [moduleArrival, setModuleArrival] = useState(returnTarget || null)
  const [rewardInfo, setRewardInfo] = useState(null)
  const rewardTimerRef = useRef(null)

  useEffect(() => () => {
    if (rewardTimerRef.current) clearTimeout(rewardTimerRef.current)
  }, [])

  useEffect(() => {
    if (!classroomMode) {
      const retention = trackRetentionOpen({ profileId, ageGroup: 'toddler' })
      if (retention?.isNewDay) {
        update(p => ({
          ...p,
          retentionTelemetry: recordRetentionOpen(p.retentionTelemetry, {
            date: retention.today,
            source: retention.returnSource,
            at: Date.now(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          }),
        }))
      }
    }
  }, [classroomMode, profileId])
  useEffect(() => {
    if (returnTarget) {
      update(p => ({ ...p, childInterest: recordInterestStart(p.childInterest, returnTarget, { source: 'notification' }) }))
    }
  // run once for the consumed return target
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openModule = useCallback((to, interestSource = 'choice') => {
    if (to === 'tiny-picnic' || TODDLER_MODULES.some(module => module.id === to)) activityTapped(to)
    stopAllSpeech('navigation')
    if (['colours','shapes','numbers','animals','fruits','bodyparts','alphabet','quizshow'].includes(to)) {
      update(p => ({ ...p, childInterest: recordInterestStart(p.childInterest, to, { source: interestSource }) }))
    }
    setScreen(to)
    let skipArrival = false
    try { skipArrival = sessionStorage.getItem('bloom_living_launch') === to; if (skipArrival) sessionStorage.removeItem('bloom_living_launch') } catch {}
    if (!skipArrival && !['first-mission', 'starter-path', 'library'].includes(interestSource) && ['colours','shapes','numbers','animals','fruits','bodyparts','alphabet','quizshow'].includes(to)) setModuleArrival(to)
  }, [update, activityTapped])

  // Auto-assign default buddy on first visit so child skips the buddy picker
  useEffect(() => {
    if (!progress.toddlerAvatar) {
      update(p => ({ ...p, toddlerAvatar: 'jj' }))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Weekly digest
  useEffect(() => {
    if (progressReady) void sendAutoDigest({ profileId, progress, profileName, parentEmail: guardianEmail })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId, guardianEmail, progressReady])

  const theme = TODDLER_THEMES[progress.toddlerAvatar] || TODDLER_THEMES.jj

  const handleAvatarSelect = useCallback((key) => {
    update(p => ({ ...p, toddlerAvatar: key }))
    setScreen(moodLoggedToday ? 'home' : 'mood')
  }, [update, moodLoggedToday])

  const handleMoodComplete = useCallback((mood) => {
    update(p => {
      const existing = p.moodLog || []
      const next = [...existing.filter(e => e.date !== todayKey), { date: todayKey, mood: mood.key, emoji: mood.emoji, at: Date.now() }]
      return { ...p, moodLog: next.slice(-60) }
    })
    setScreen('home')
  }, [update, todayKey])

  const handleModuleDone = useCallback((moduleId, stars, sessionTotal, options = {}) => {
    const { suppressCompletionModal = false } = options
    trackActivityComplete(moduleId, 'toddler', profileId)
    const today = todayStamp()
    const firstTreasureToday = progress[moduleId]?.lastPlayedDate !== today
    const total = Math.max(1, Number(sessionTotal) || getToddlerSessionSize(getToddlerLevel(progress[moduleId]?.played || 0), 10))
    const correct = Math.min(total, Math.max(0, Number(stars) || 0))
    const choiceEvidence = options.firstTryCorrect === correct && options.supportedCorrect === total - correct && options.completedCorrect === total
      ? { firstTryCorrect: correct, supportedCorrect: total - correct, completedCorrect: total } : {}
    const coinAwarded = correct > 0 && canEarnBloomCoin(progress.avatarWorkshop, moduleId, today)
    const firstMission = !hasCompletedFirstMission(progress)
    const starterBefore = getStarterPathState(progress, 'toddler')
    const starterAfter = getStarterPathCompletion(progress, 'toddler', moduleId)
    if (coinAwarded) trackEvent('bloom_coin_earned', { module: moduleId, age_group: 'toddler' })
    update(p => {
      const firstToday = p[moduleId]?.lastPlayedDate !== today
      const nextPlayed = (p[moduleId]?.played || 0) + 1
      const nextProgress = {
        ...recordAdaptiveSession(p, moduleId, { total, correct, struggles: [] }),
        retentionTelemetry: firstMission
          ? recordActivationTelemetry(p.retentionTelemetry, {
              type: 'activation_first_mission_completed',
              date: today,
              module: moduleId,
              at: Date.now(),
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
            })
          : p.retentionTelemetry,
        childInterest: recordInterestComplete(p.childInterest, moduleId, { score: correct }),
        totalStars: (p.totalStars || 0) + correct,
        toddlerTreasurePoints: (p.toddlerTreasurePoints || 0) + (firstToday ? 5 : 0),
        [moduleId]: {
          ...p[moduleId],
          stars: Math.max(p[moduleId]?.stars || 0, stars),
          played: nextPlayed,
          level: getToddlerLevel(nextPlayed),
          lastPlayedDate: today,
        },
      }
      return correct > 0
        ? awardBloomCoin(nextProgress, moduleId, today).progress
        : nextProgress
    })
    logSession({
      module: moduleId,
      stars: correct,
      total,
      correct,
      accuracy: Math.round((correct / total) * 100),
      ...choiceEvidence,
      date: Date.now(),
      ...(options.foundationStrands ? { foundationStrands: options.foundationStrands } : {}),
      ...(options.foundationArcs ? { foundationArcs: options.foundationArcs } : {}),
      ...(options.foundationLessonId ? { foundationLessonId: options.foundationLessonId } : {}),
    })
    if (firstMission) trackEvent('activation_first_mission_completed', { age_group: 'toddler', module: moduleId })
    confetti({ particleCount: 120, spread: 140, origin: { x: 0.5, y: 0.3 } })
    const eventId=`learning:${profileId || 'local'}:${moduleId}:${Date.now()}`
    window.dispatchEvent(new CustomEvent('yaagvi:celebrate',{detail:{module:moduleId,stars,eventId}}))
    if (!suppressCompletionModal) {
      const reward = [
        coinAwarded ? '+1 Bloom Coin for your Avatar Workshop!' : null,
        firstTreasureToday ? 'You found 5 new treasure points!' : 'Your practice made this adventure stronger.',
      ].filter(Boolean).join(' ')
      window.dispatchEvent(new CustomEvent('bloom:game-complete',{detail:{
        module:moduleId,
        stars: correct,
        total,
        correct,
        ...choiceEvidence,
        eventId,
        reward,
        firstMission,
        starterPath: starterBefore.active ? {
          completed: starterAfter.completed,
          total: starterAfter.total,
          nextTitle: starterAfter.module?.label || '',
          complete: !starterAfter.active,
        } : null,
      }}))
    }
  }, [update, logSession, progress, profileId])

  if (!classroomMode && screen === 'tiny-picnic') {
    return <VoiceContext.Provider value="en-US-AnaNeural"><ActivityReady moduleId="tiny-picnic" onReady={activityStarted}><TinyPicnic progress={progress} update={update} onExplore={() => openModule('library')} onBack={() => openModule('home')} /></ActivityReady></VoiceContext.Provider>
  }
  if (!classroomMode && screen === 'library') return <VoiceContext.Provider value="en-US-AnaNeural"><ActivityLibrary ageGroup="toddler" progress={progress}
    onLaunch={id => openModule(id, 'library')} onHome={() => openModule('home')} onGuided={() => openModule('journey')}
    onParents={parentPin || verifyParentPin ? () => openModule('parent') : undefined} /></VoiceContext.Provider>
  if (!classroomMode && screen === 'home') {
    return <VoiceContext.Provider value="en-US-AnaNeural"><TinyHome profileName={profileName} progress={progress}
      onPlay={() => { if (progress.collectionAdventures?.tiny?.state?.phase === 'complete') update(p => applyCollectionAction(p, 'tiny', {type:'REPLAY'})); openModule('tiny-picnic') }}
      onExplore={() => openModule('library')} onParents={parentPin || verifyParentPin ? () => openModule('parent') : undefined} onSwitchProfiles={onSwitchProfiles} /></VoiceContext.Provider>
  }

  if (screen === 'avatar') {
    return <ScreenEnter key={screen}><ToddlerAvatarSelector onSelect={handleAvatarSelect} /></ScreenEnter>
  }

  if (screen === 'mood') {
    return <ScreenEnter key={screen}><MoodCheckIn avatar={progress.toddlerAvatar} profileName={profileName} themeOverride={theme} onComplete={handleMoodComplete} onSkip={() => handleMoodComplete({ key: 'skipped', emoji: '⏭️' })} /></ScreenEnter>
  }

  if (screen === 'parent') {
    return (
      <ScreenEnter key={screen}>
        <ParentZone
          progressReady={progressReady}
          avatar={progress.toddlerAvatar || 'rumi'}
          progress={progress}
          profileId={profileId}
          profileName={profileName}
          profileAgeGroup={profileAgeGroup}
          parentPin={parentPin}
          verifyParentPin={verifyParentPin}
          onBack={() => setScreen('home')}
          onSetChallenge={() => {}}
          onAddSticker={addSticker}
          onReset={resetProgress}
          onSwitchProfiles={onSwitchProfiles}
          onUpdateProgress={(patch) => update(p => ({ ...p, ...patch }))}
          onUpdateProfile={onUpdateProfile}
          onLogout={onLogout}
          guardianEmail={guardianEmail}
          onUpdateGuardian={onUpdateGuardian}
          classroomMode={classroomMode}
        />
      </ScreenEnter>
    )
  }

  if (screen === 'wonderworld') {
    return <ScreenEnter key={screen}><WonderWorld ageGroup="toddler" progress={progress} profileName={profileName} onUpdateProgress={(patch)=>update(p=>({...p,...(typeof patch==='function'?patch(p):patch)}))} onBack={()=>setScreen('home')}/></ScreenEnter>
  }

  if (screen === 'wonderwhy') {
    return (
      <ScreenEnter key={screen}>
        <VoiceContext.Provider value="en-US-AnaNeural">
          <WonderWhy
            ageGroup="toddler"
            profileName={profileName}
            progress={progress}
            onUpdateProgress={(patch)=>update(p=>({...p,...(typeof patch==='function'?patch(p):patch)}))}
            onAddStars={(module, stars, sessionData)=>handleModuleDone(module, stars, stars, { ...sessionData, suppressCompletionModal: true })}
            onBack={()=>setScreen('home')}
          />
        </VoiceContext.Provider>
      </ScreenEnter>
    )
  }

  const goHome = () => {
    update(p => ({ ...p, childInterest: recordInterestExit(p.childInterest, screen) }))
    setScreen('home')
  }

  const moduleMap = {
    colours:   <ToddlerChoiceModule moduleId="colours" played={progress.colours?.played || 0} onDone={(s, t, evidence) => handleModuleDone('colours', s, t, evidence)} onBack={goHome} />,
    shapes:    <ToddlerChoiceModule moduleId="shapes" played={progress.shapes?.played || 0} onDone={(s, t, evidence) => handleModuleDone('shapes', s, t, evidence)} onBack={goHome} />,
    numbers:   <ToddlerChoiceModule moduleId="numbers" played={progress.numbers?.played || 0} onDone={(s, t, evidence) => handleModuleDone('numbers', s, t, evidence)} onBack={goHome} />,
    animals:   <ToddlerChoiceModule moduleId="animals" played={progress.animals?.played || 0} onDone={(s, t, evidence) => handleModuleDone('animals', s, t, evidence)} onBack={goHome} />,
    fruits:    <ToddlerChoiceModule moduleId="fruits" played={progress.fruits?.played || 0} onDone={(s, t, evidence) => handleModuleDone('fruits', s, t, evidence)} onBack={goHome} />,
    bodyparts: <ToddlerChoiceModule moduleId="bodyparts" played={progress.bodyparts?.played || 0} onDone={(s, t, evidence) => handleModuleDone('bodyparts', s, t, evidence)} onBack={goHome} />,
    alphabet:  <ToddlerChoiceModule moduleId="alphabet" played={progress.alphabet?.played || 0} onDone={(s, t, evidence) => handleModuleDone('alphabet', s, t, evidence)} onBack={goHome} />,
    quizshow:  <BloomQuizShow ageGroup="toddler" profileName={profileName} played={progress.quizshow?.played || 0} onBack={goHome} onComplete={({ correct, total }) => { handleModuleDone('quizshow', correct, total, { suppressCompletionModal: true }); goHome() }} />,
  }

  if (moduleMap[screen]) {
    // Offer a different game next, so finishing does not lead straight back into the same one.
    const nextId = !classroomMode && TINY_GAME_IDS.includes(screen) ? pickNextTinyGame(progress, screen, todayStamp()) : null
    const nextGame = nextId ? { label: TODDLER_CHOICE_GAMES[nextId].title, icon: TODDLER_MODULES.find(module => module.id === nextId)?.emoji || '⭐', onGo: () => openModule(nextId, 'next-game') } : null
    return (
      <ScreenEnter key={screen}>
        <VoiceContext.Provider value="en-US-AnaNeural">
          <ActivityReady moduleId={screen} onReady={moduleArrival === screen ? undefined : activityStarted}><AdventureModuleFrame moduleId={screen} ageGroup="toddler" progress={progress} onUpdateProgress={update} next={nextGame} onMap={() => { setModuleArrival(null); goHome() }}>{moduleMap[screen]}</AdventureModuleFrame></ActivityReady>
          <AnimatePresence>
            {moduleArrival === screen && <ModuleArrival ageGroup="toddler" moduleId={screen} profileName={profileName} onStart={() => setModuleArrival(null)} onBack={() => { setModuleArrival(null); goHome() }} />}
          </AnimatePresence>
        </VoiceContext.Provider>
      </ScreenEnter>
    )
  }

  return (
    <ScreenEnter key={screen}>
    <VoiceContext.Provider value="en-US-AnaNeural">
      {!classroomMode && <button className="m-4 px-5 py-3 rounded-2xl bg-white text-green-900 font-bold" onClick={() => openModule('home')}>Back to my home</button>}
      <ToddlerDashboard
        theme={theme}
        profileId={profileId}
        profileName={profileName}
        progress={progress}
        onNavigate={openModule}
        onSwitchProfiles={onSwitchProfiles}
        onParent={parentPin ? () => setScreen('parent') : undefined}
        onUpdateProgress={(patch) => update(p => ({ ...p, ...patch }))}
        onWonderWorld={() => setScreen('wonderworld')}
      />
      <RetentionSetup
        profileId={profileId}
        profileName={profileName}
        profileAgeGroup={profileAgeGroup}
        guardianEmail={guardianEmail}
        parentPin={parentPin}
        verifyParentPin={verifyParentPin}
        progress={progress}
        onUpdateProgress={(patch) => update(p => ({ ...p, ...patch }))}
        classroomMode={classroomMode}
      />
      <AnimatePresence>
        {rewardInfo && (
          <motion.div
            key="reward"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-6"
            style={{ background: 'rgba(0,0,0,0.65)' }}
            onClick={() => setRewardInfo(null)}
          >
            <motion.div
              initial={{ scale: 0.5, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 1.05, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="w-full max-w-xs rounded-[32px] p-8 flex flex-col items-center gap-4 text-center"
              style={{
                background: `linear-gradient(160deg, ${theme.primary}cc, ${theme.glow}55)`,
                border: '3px solid rgba(255,255,255,0.35)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              }}
              onClick={e => e.stopPropagation()}
            >
              <motion.div
                animate={{ rotate: [0, -15, 15, -8, 0], scale: [1, 1.3, 1] }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="text-7xl"
              >
                {rewardInfo.mod?.emoji || '⭐'}
              </motion.div>

              <div>
                <p className="font-bubble text-white text-2xl">Well done!</p>
                <p className="font-round text-white/70 text-base mt-1">{rewardInfo.mod?.label}</p>
              </div>

              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: 'spring' }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.4)' }}
              >
                <span className="text-2xl">⭐</span>
                <span className="font-bubble text-white text-2xl">
                  {rewardInfo.treasure > 0 ? `+${rewardInfo.treasure} stars` : 'Super practice!'}
                </span>
              </motion.div>

              <div className="flex gap-1">
                {[1, 2, 3].map(n => (
                  <motion.span key={n}
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ delay: 0.5 + n * 0.1, type: 'spring' }}
                    className="text-3xl" style={{ opacity: n <= rewardInfo.stars ? 1 : 0.2 }}>
                    ⭐
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </VoiceContext.Provider>
    </ScreenEnter>
  )
}
