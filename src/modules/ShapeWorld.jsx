import React, { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from '../lib/celebrate.js'
import { useSpeech } from '../hooks/useSpeech'
import { useVisibilityTimers } from '../hooks/useVisibilityTimers'
import { THEMES } from '../themes'
import InteractiveYaagvi, { useYaagviReactions } from '../components/InteractiveYaagvi'
import AdventureCompleteBanner from '../components/AdventureCompleteBanner'

// ── 3D Shape data from school lesson ─────────────────────────────────────────
const SHAPES = [
  {
    name: 'Cube',
    emoji: '🟦',
    alt: '📦',
    faces: 6,
    faceType: 'squares',
    stacks: true,
    rolls: false,
    vertices: 8,
    edges: 12,
    colour: '#4D96FF',
    fun: 'A cube has 6 flat square faces. It stacks brilliantly and makes a very stable base!',
    example: 'Like a wooden block or a dice 🎲',
  },
  {
    name: 'Sphere',
    emoji: '⚽',
    alt: '🌍',
    faces: 0,
    faceType: 'curved surface (no flat faces)',
    stacks: false,
    rolls: true,
    vertices: 0,
    edges: 0,
    colour: '#22C55E',
    fun: 'A sphere has no flat faces at all — it is completely round. It rolls in every direction!',
    example: 'Like a football or an orange 🍊',
  },
  {
    name: 'Cylinder',
    emoji: '🥫',
    alt: '🪣',
    faces: 2,
    faceType: 'circles + 1 curved side',
    stacks: true,
    rolls: true,
    vertices: 0,
    edges: 2,
    colour: '#F59E0B',
    fun: 'A cylinder has 2 flat circle faces on top and bottom. It can stack AND roll on its side!',
    example: 'Like a tin can or a toilet roll 🚽',
  },
  {
    name: 'Cone',
    emoji: '🍦',
    alt: '🔺',
    faces: 1,
    faceType: 'circle base + curved side',
    stacks: false,
    rolls: true,
    vertices: 1,
    edges: 1,
    colour: '#EF4444',
    fun: 'A cone has 1 flat circular base and a pointed tip called a vertex. It rolls in a circle!',
    example: 'Like an ice cream cone 🍦 or a party hat 🎉',
  },
  {
    name: 'Cuboid',
    emoji: '📦',
    alt: '🧱',
    faces: 6,
    faceType: 'rectangles',
    stacks: true,
    rolls: false,
    vertices: 8,
    edges: 12,
    colour: '#8B5CF6',
    fun: 'A cuboid is like a cube but with rectangles instead of squares. Perfect for building!',
    example: 'Like a cereal box or a brick 🧱',
  },
  {
    name: 'Pyramid',
    emoji: '🔺',
    alt: '⛺',
    faces: 5,
    faceType: '1 square base + 4 triangles',
    stacks: false,
    rolls: false,
    vertices: 5,
    edges: 8,
    colour: '#EC4899',
    fun: 'A pyramid has a flat square base with 4 triangular faces that meet at a point on top!',
    example: 'Like the Egyptian pyramids 🏛️ or a party hat',
  },
]

// ── Question bank ─────────────────────────────────────────────────────────────
// A quiz is a fresh mix each time. From the 4th quiz it adds everyday objects
// and counting flat faces; from the 7th, shapes that do two things and corners.
const shuffle = list => {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
const nameOptions = answer => shuffle([
  { label: answer, correct: true },
  ...shuffle(SHAPES.filter(s => s.name !== answer)).slice(0, 3).map(s => ({ label: s.name, correct: false })),
])
// Everyday things children know, each clearly one shape.
const EVERYDAY = [
  { thing: 'a tin of beans 🥫', shape: 'Cylinder' }, { thing: 'a football ⚽', shape: 'Sphere' },
  { thing: 'an ice-cream cone 🍦', shape: 'Cone' }, { thing: 'a dice 🎲', shape: 'Cube' },
  { thing: 'a cereal box 📦', shape: 'Cuboid' }, { thing: 'the Great Pyramid in Egypt', shape: 'Pyramid' },
  { thing: 'an orange 🍊', shape: 'Sphere' }, { thing: 'a party hat 🥳', shape: 'Cone' },
]
const shapeQuizLevel = played => played < 3 ? 1 : played < 6 ? 2 : 3

function makeQuestions(level = 1) {
  const basic = SHAPES.flatMap(shape => [
    { id: `name-${shape.name}`, shape, question: `What shape is this? ${shape.emoji}`, type: 'name', options: nameOptions(shape.name) },
    { id: `roll-${shape.name}`, shape, question: `Does the ${shape.name} ${shape.emoji} roll?`, type: 'yesno',
      options: [{ label: 'Yes, it rolls! 🏃', correct: shape.rolls }, { label: 'No, it doesn\'t roll', correct: !shape.rolls }] },
    { id: `stack-${shape.name}`, shape, question: `Can the ${shape.name} ${shape.emoji} stack?`, type: 'yesno',
      options: [{ label: 'Yes, it stacks! 📚', correct: shape.stacks }, { label: 'No, it doesn\'t stack', correct: !shape.stacks }] },
  ])
  if (level === 1) return shuffle(basic).slice(0, 9)
  const everyday = EVERYDAY.map(item => {
    const shape = SHAPES.find(s => s.name === item.shape)
    return { id: `thing-${item.thing}`, shape, question: `Which shape is ${item.thing} like?`, type: 'everyday', options: nameOptions(shape.name) }
  })
  const faces = SHAPES.filter(s => s.faces > 0 && s.faces <= 6).map(shape => {
    const near = [...new Set([shape.faces, shape.faces + 1, Math.max(1, shape.faces - 1), shape.faces + 2])].slice(0, 3)
    return { id: `faces-${shape.name}`, shape, question: `How many flat faces does the ${shape.name} ${shape.emoji} have?`, type: 'faces',
      options: shuffle(near.map(n => ({ label: String(n), correct: n === shape.faces }))) }
  })
  if (level === 2) return shuffle([...shuffle(basic).slice(0, 4), ...shuffle(everyday).slice(0, 3), ...shuffle(faces).slice(0, 3)])
  const both = SHAPES.filter(s => s.stacks && s.rolls)
  const thinking = [
    { id: 'stack-and-roll', shape: both[0], question: 'Which shape can stack AND roll?', type: 'name', options: nameOptions(both[0].name) },
    { id: 'no-flat-faces', shape: SHAPES.find(s => s.faces === 0), question: 'Which shape has no flat faces at all?', type: 'name', options: nameOptions(SHAPES.find(s => s.faces === 0).name) },
    { id: 'one-point', shape: SHAPES.find(s => s.name === 'Cone'), question: 'Which shape has a round base and one point on top?', type: 'name', options: nameOptions('Cone') },
    ...SHAPES.filter(s => s.vertices >= 5).map(shape => ({ id: `corners-${shape.name}`, shape, question: `How many corners does the ${shape.name} ${shape.emoji} have?`, type: 'corners',
      options: shuffle([shape.vertices, shape.vertices - 1, shape.vertices + 2].map(n => ({ label: String(n), correct: n === shape.vertices }))) })),
  ]
  return shuffle([...shuffle(basic).slice(0, 2), ...shuffle(everyday).slice(0, 2), ...shuffle(faces).slice(0, 2), ...shuffle(thinking).slice(0, 4)])
}

// ── Tower challenge ───────────────────────────────────────────────────────────
// Which shapes are best for the bottom of a tower? Stackable ones!
const TOWER_QUESTION = {
  question: 'Choose all the shapes we can stack upright, with a flat bottom and a flat top.',
  hint: 'We need a flat bottom to stand on and a flat top to hold the next block.',
  answer: SHAPES.filter(s => s.stacks).map(s => s.name),
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function ShapeWorld({ avatar, progress, onAddStars, onBack, profileName }) {
  const theme = THEMES[avatar] || THEMES.rumi
  const { speak } = useSpeech()
  const [mode, setMode]         = useState('menu')   // menu | learn | quiz | tower
  const [currentShape, setCurrentShape] = useState(0)
  const quizLevel = shapeQuizLevel(progress?.shapes?.quizPlayed || 0)
  const [questions, setQuestions] = useState(() => makeQuestions(quizLevel))
  const [qIdx, setQIdx]         = useState(0)
  const [selected, setSelected] = useState(null)
  const [feedback, setFeedback] = useState(null)     // 'correct' | 'wrong'
  const [correct, setCorrect]   = useState(0)
  const [questionMisses, setQuestionMisses] = useState(0)
  const strugglesRef = useRef([])
  const [towerPicks, setTowerPicks] = useState(new Set())
  const [towerChecked, setTowerChecked] = useState(false)
  const [towerFeedback, setTowerFeedback] = useState('')
  const towerAttemptsRef = useRef(0)

  const { reaction: yaagviReaction, react: reactYaagvi } = useYaagviReactions({
    activityKey: `${mode}-${qIdx}-${currentShape}-${towerPicks.size}`,
    active: (mode === 'quiz' && !feedback && qIdx < questions.length) ||
      (mode === 'tower' && !towerChecked),
  })

  const shape = SHAPES[currentShape]
  const question = questions[qIdx]
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const { track, clearAll } = useVisibilityTimers()

  // ── Speak on learn mode shape change ──
  useEffect(() => {
    if (mode === 'learn') {
      reactYaagvi('shape')
      speak(`${shape.name}. ${shape.fun}. ${shape.example}`, { mood: 'instruct' })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentShape, mode])

  useEffect(() => {
    if (mode === 'quiz' && question) {
      reactYaagvi('question')
      speak(question.question, { mood: 'question' })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIdx, mode])

  useEffect(() => {
    if (mode === 'tower') {
      reactYaagvi('build')
      speak(TOWER_QUESTION.question, { mood: 'question' })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  const enterMode = useCallback((nextMode) => {
    clearAll()
    lockedRef.current = false
    completedRef.current = false
    if (nextMode === 'learn') {
      setCurrentShape(0)
    }
    if (nextMode === 'quiz') {
      lockedRef.current = false
      completedRef.current = false
      setQuestions(makeQuestions(quizLevel))
      setQIdx(0)
      setSelected(null)
      setFeedback(null)
      setCorrect(0)
      setQuestionMisses(0)
      strugglesRef.current = []
    }
    if (nextMode === 'tower') {
      towerAttemptsRef.current = 0
      setTowerPicks(new Set())
      setTowerChecked(false)
      setTowerFeedback('')
    }
    setMode(nextMode)
    reactYaagvi(nextMode === 'tower' ? 'build' : nextMode === 'learn' ? 'shape' : 'start')
  }, [reactYaagvi, quizLevel, clearAll])

  const leave = () => { clearAll(); onBack() }

  const handleAnswer = useCallback((opt) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    setSelected(opt)
    const firstTry = questionMisses === 0
    const nextCorrect = correct + (opt.correct && firstTry ? 1 : 0)
    if (opt.correct) {
      setFeedback('correct')
      setCorrect(nextCorrect)
      reactYaagvi('correct', { streak: nextCorrect % 3 === 0 ? 3 : 1 })
      speak('Correct! Great thinking!', { mood: 'celebrate' })
    } else {
      setFeedback('wrong')
      const misses = questionMisses + 1
      setQuestionMisses(misses)
      if (misses === 1) strugglesRef.current.push(question.question)
      reactYaagvi('wrong', { attempt: misses })
      speak(misses === 1 ? `Good try. ${question.shape.fun} Look again.` : 'Keep trying. Think about whether it rolls, stacks, or has flat faces.', { mood: 'instruct' })
    }
    track(() => {
      setFeedback(null)
      setSelected(null)
      if (!opt.correct) {
        lockedRef.current = false
        return
      }
      setQuestionMisses(0)
      if (qIdx < questions.length - 1) {
        setQIdx(q => q + 1)
        lockedRef.current = false
      } else {
        completedRef.current = true
        const total = questions.length
        speak(
          `You explored every shape, ${profileName || 'superstar'}! ${nextCorrect} on your first try${total > nextCorrect ? ` and ${total - nextCorrect} after another look` : ''}. Keep noticing shapes around you!`,
          { mood: 'celebrate' }
        )
        confetti({ particleCount: 100, spread: 100, origin: { x: 0.5, y: 0.5 } })
        reactYaagvi('complete')
        onAddStars('shapes', Math.max(1, Math.ceil(nextCorrect / 3)), { total, correct: nextCorrect, firstTryCorrect: nextCorrect, supportedCorrect: total - nextCorrect, completedCorrect: total, struggles: strugglesRef.current, quiz: true })
        setQIdx(total) // trigger isLast result screen
      }
    }, 1400)
  }, [correct, questionMisses, qIdx, questions, speak, profileName, onAddStars, question, track, reactYaagvi])

  const checkTower = useCallback(() => {
    if (completedRef.current || towerPicks.size === 0) return
    const firstTry = towerAttemptsRef.current++ === 0
    const correctAnswers = new Set(TOWER_QUESTION.answer)
    const allCorrect = [...correctAnswers].every(a => towerPicks.has(a))
      && [...towerPicks].every(p => correctAnswers.has(p))
    setTowerChecked(true)
    if (allCorrect) {
      completedRef.current = true
      reactYaagvi('complete')
      speak('You found them! Their flat bottoms and flat tops let us stack another block above.', { mood: 'celebrate' })
      confetti({ particleCount: 80, spread: 80 })
      onAddStars('shapes', 2, { total: 1, correct: firstTry ? 1 : 0, firstTryCorrect: firstTry ? 1 : 0, supportedCorrect: firstTry ? 0 : 1, completedCorrect: 1, struggles: firstTry ? [] : [TOWER_QUESTION.question] })
    } else {
      setTowerChecked(false)
      setTowerFeedback('Look for a flat bottom AND a flat top, so another block can sit above. Try again!')
      reactYaagvi('hint')
      speak('Look for a flat bottom and a flat top. A pointed top cannot hold our next block. Try again!', { mood: 'instruct' })
    }
  }, [towerPicks, speak, onAddStars, reactYaagvi])

  // ── MENU ──────────────────────────────────────────────────────────────────
  if (mode === 'menu') {
    return (
      <div className="min-h-screen pb-8 flex flex-col" style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
        <div className="flex items-center px-4 pt-safe pb-4">
          <motion.button whileTap={{ scale: 0.9 }} onClick={leave}
            className="w-10 h-10 rounded-full flex items-center justify-center shadow mr-3"
            style={{ background: theme.card, color: theme.text }}>←</motion.button>
          <div>
            <h1 className="font-bubble text-3xl shimmer-text">Shape World 🔷</h1>
            <p className="font-round text-sm opacity-60" style={{ color: theme.text }}>3D Shapes Explorer</p>
          </div>
        </div>

        <div className="px-4">
          <InteractiveYaagvi reaction={yaagviReaction} placement="strip" />
        </div>

        <div className="px-4 mb-6 p-4 rounded-3xl mx-4"
          style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
          <p className="font-bubble text-white text-lg">What you'll learn</p>
          <p className="font-round text-white/90 text-sm mt-1">
            Explore cubes, spheres, cones and more — just like in school!
            Find out which shapes roll, stack, and make great towers 🏗️
          </p>
        </div>

        <div className="flex flex-col gap-4 px-4">
          {[
            { id: 'learn', emoji: '📖', title: 'Learn the Shapes', desc: 'Explore all 6 shapes with fun facts', color: '#4D96FF' },
            { id: 'quiz',  emoji: '🧠', title: 'Shape Quiz',       desc: `Answer ${questions.length} questions`, color: '#22C55E' },
            { id: 'tower', emoji: '🏗️', title: 'Build a Tower',    desc: 'Which shapes make the best base?', color: '#F59E0B' },
          ].map((item, i) => (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => enterMode(item.id)}
              className="flex items-center gap-4 p-4 rounded-3xl shadow-lg text-left"
              style={{ background: theme.card, border: `2px solid ${item.color}40` }}
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
                style={{ background: item.color + '25' }}>
                {item.emoji}
              </div>
              <div className="flex-1">
                <p className="font-bubble text-lg" style={{ color: theme.text }}>{item.title}</p>
                <p className="font-round text-sm opacity-60" style={{ color: theme.text }}>{item.desc}</p>
              </div>
              <span style={{ color: item.color, fontSize: 22 }}>▶</span>
            </motion.button>
          ))}
        </div>
      </div>
    )
  }

  // ── LEARN ─────────────────────────────────────────────────────────────────
  if (mode === 'learn') {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
        <div className="flex items-center justify-between px-4 pt-safe pb-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => enterMode('menu')}
            className="w-10 h-10 rounded-full flex items-center justify-center shadow"
            style={{ background: theme.card, color: theme.text }}>←</motion.button>
          <p className="font-bubble text-lg shimmer-text">{currentShape + 1} / {SHAPES.length}</p>
          <div className="w-10" />
        </div>

        {/* Dot progress */}
        <div className="flex gap-2 justify-center mb-3">
          {SHAPES.map((_, i) => (
            <motion.button key={i}
              onClick={() => setCurrentShape(i)}
              className="w-3 h-3 rounded-full"
              style={{ background: i === currentShape ? shape.colour : theme.secondary }}
            />
          ))}
        </div>

        <div className="px-4">
          <InteractiveYaagvi reaction={yaagviReaction} placement="strip" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={currentShape}
            initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }}
            className="flex-1 mx-4 flex flex-col gap-4">

            {/* Shape hero card */}
            <div className="rounded-3xl p-6 text-center shadow-xl"
              style={{ background: `linear-gradient(135deg, ${shape.colour}CC, ${shape.colour}88)` }}>
              <motion.div
                className="text-[120px] leading-none mb-3"
                animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                {shape.emoji}
              </motion.div>
              <h2 className="font-bubble text-4xl text-white">{shape.name}</h2>
              <p className="font-round text-white/90 text-sm mt-1">{shape.example}</p>
            </div>

            {/* Properties */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Flat Faces', value: shape.faces === 0 ? 'None' : `${shape.faces} (${shape.faceType})`, emoji: '🔲' },
                { label: 'Rolls?', value: shape.rolls ? 'Yes! 🏃' : 'No 🚫', emoji: '⚽', ok: shape.rolls },
                { label: 'Stacks?', value: shape.stacks ? 'Yes! 📚' : 'No 🚫', emoji: '📚', ok: shape.stacks },
                { label: 'Vertices', value: shape.vertices === 0 ? 'None' : String(shape.vertices), emoji: '📍' },
              ].map((prop, i) => (
                <motion.div key={i}
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ delay: i * 0.1, type: 'spring' }}
                  className="p-3 rounded-2xl shadow text-center"
                  style={{ background: theme.card }}>
                  <div className="text-xl mb-1">{prop.emoji}</div>
                  <p className="font-round text-xs opacity-60 mb-0.5" style={{ color: theme.text }}>{prop.label}</p>
                  <p className="font-bubble text-sm" style={{ color: theme.text }}>{prop.value}</p>
                </motion.div>
              ))}
            </div>

            {/* Fun fact */}
            <div className="p-4 rounded-2xl" style={{ background: `${shape.colour}20`, border: `2px solid ${shape.colour}50` }}>
              <p className="font-round text-sm" style={{ color: theme.text }}>💡 {shape.fun}</p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Nav buttons */}
        <div className="flex gap-3 px-4 py-4">
          <motion.button whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentShape(i => Math.max(0, i - 1))}
            disabled={currentShape === 0}
            className="flex-1 py-3 rounded-2xl font-bubble text-white disabled:opacity-30"
            style={{ background: theme.primary }}>
            ← Previous
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (currentShape < SHAPES.length - 1) setCurrentShape(i => i + 1)
              else enterMode('menu')
            }}
            className="flex-1 py-3 rounded-2xl font-bubble text-white"
            style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
            {currentShape < SHAPES.length - 1 ? 'Next →' : 'Done! 🎉'}
          </motion.button>
        </div>
      </div>
    )
  }

  // ── QUIZ ──────────────────────────────────────────────────────────────────
  if (mode === 'quiz') {
    const isLast = qIdx >= questions.length
    if (isLast) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6"
          style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
          <div className="text-8xl mb-4">🏆</div>
          <InteractiveYaagvi reaction={yaagviReaction} placement="inline" />
          <h2 className="font-bubble text-4xl shimmer-text mb-2">Shape Explorer!</h2>
          <p className="font-round text-lg text-center mb-6" style={{ color: theme.text }}>
            {correct} on your first try · {questions.length - correct} after another look
          </p>
          <AdventureCompleteBanner icon="🔷" />
          <motion.button whileTap={{ scale: 0.9 }} onClick={leave}
            className="px-10 py-4 rounded-2xl font-bubble text-white text-xl shadow-lg"
            style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
            Return to Treasure Map →
          </motion.button>
        </div>
      )
    }

    return (
      <div className="min-h-screen flex flex-col" style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
        <div className="flex items-center justify-between px-4 pt-safe pb-3">
          <motion.button aria-label="Back to shape menu" whileTap={{ scale: 0.9 }} onClick={() => enterMode('menu')}
            className="w-10 h-10 rounded-full flex items-center justify-center shadow"
            style={{ background: theme.card, color: theme.text }}>←</motion.button>
          <div className="text-center">
            <p className="font-bubble text-base" style={{ color: theme.primary }}>{qIdx + 1} / {questions.length}</p>
            <p className="font-round text-xs opacity-60" style={{ color: theme.text }}>✅ {correct} first try</p>
          </div>
          <div className="text-2xl">{question.shape.emoji}</div>
        </div>

        {/* Progress bar */}
        <div className="mx-4 h-2 rounded-full mb-4" style={{ background: theme.secondary }}>
          <motion.div className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent})` }}
            animate={{ width: `${((qIdx) / questions.length) * 100}%` }}
            transition={{ duration: 0.5 }} />
        </div>

        <div className="px-4">
          <InteractiveYaagvi reaction={yaagviReaction} placement="strip" />
        </div>

        {/* Shape display */}
        <motion.div key={qIdx}
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          className="flex-1 flex flex-col px-4 gap-4">

          <div className="rounded-3xl p-6 flex flex-col items-center shadow-xl"
            style={{ background: `linear-gradient(135deg, ${question.shape.colour}BB, ${question.shape.colour}66)` }}>
            <motion.div
              className="text-[90px] leading-none"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2, repeat: Infinity }}>
              {question.shape.emoji}
            </motion.div>
          </div>

          <p className="font-bubble text-xl text-center" style={{ color: theme.text }}>
            {question.question}
          </p>

          <div className={`grid gap-3 ${question.options.length === 2 ? 'grid-cols-2' : 'grid-cols-2'}`}>
            {question.options.map((opt, i) => {
              const isSel = selected === opt
              const showRight = feedback === 'correct' && opt.correct
              const showWrong = feedback && isSel && !opt.correct
              return (
                <motion.button key={i} data-companion-answer={opt.correct ? 'correct' : 'wrong'}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handleAnswer(opt)}
                  disabled={!!feedback}
                  className="py-4 px-3 rounded-2xl font-bubble text-base shadow-md disabled:opacity-60"
                  style={{
                    background: showRight ? '#22C55E' : showWrong ? '#EF4444'
                      : `linear-gradient(135deg, ${theme.primary}, ${theme.accent})`,
                    color: 'white',
                  }}>
                  {showRight ? '✅ ' : showWrong ? '❌ ' : ''}{opt.label}
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </div>
    )
  }

  // ── TOWER CHALLENGE ───────────────────────────────────────────────────────
  if (mode === 'tower') {
    const towerPerfect = towerChecked &&
      [...towerPicks].every(pick => TOWER_QUESTION.answer.includes(pick)) &&
      TOWER_QUESTION.answer.every(answer => towerPicks.has(answer))
    return (
      <div className="min-h-screen flex flex-col" style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
        <div className="flex items-center px-4 pt-safe pb-3">
          <motion.button aria-label="Back to shape menu" whileTap={{ scale: 0.9 }} onClick={() => enterMode('menu')}
            className="w-10 h-10 rounded-full flex items-center justify-center shadow"
            style={{ background: theme.card, color: theme.text }}>←</motion.button>
          <h2 className="font-bubble text-2xl shimmer-text ml-3">Tower Challenge 🏗️</h2>
        </div>

        <div className="mx-4 p-4 rounded-3xl mb-4"
          style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
          <p className="font-bubble text-white text-base">{TOWER_QUESTION.question}</p>
          <p className="font-round text-white/80 text-sm mt-1">💡 {TOWER_QUESTION.hint}</p>
        </div>

        <div className="px-4">
          <InteractiveYaagvi reaction={yaagviReaction} placement="strip" />
        </div>

        <div
          data-testid="shape-tower-preview"
          className="mx-4 mb-4 min-h-[120px] rounded-3xl border-2 border-amber-200 bg-gradient-to-b from-sky-100 to-amber-50 flex flex-col-reverse items-center justify-start px-5 py-3 shadow-inner overflow-hidden"
        >
          {towerPicks.size === 0 ? (
            <p className="font-round text-sm text-amber-900/60 my-auto">Your tower will appear here as you choose shapes.</p>
          ) : (
            <AnimatePresence initial={false}>
              {[...towerPicks].map((name, index) => {
                const pickedShape = SHAPES.find(item => item.name === name)
                return (
                  <motion.div
                    layout
                    key={name}
                    initial={{ opacity: 0, y: -80, rotate: -14, scale: 0.65 }}
                    animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 80, rotate: 16 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 19 }}
                    className="h-10 rounded-xl border-2 border-white/80 flex items-center justify-center shadow-md font-bubble text-sm text-white"
                    style={{
                      background: pickedShape.colour,
                      width: `${Math.max(45, 82 - index * 8)}%`,
                    }}
                  >
                    <span className="text-xl mr-2">{pickedShape.emoji}</span>{pickedShape.name}
                  </motion.div>
                )
              })}
            </AnimatePresence>
          )}
        </div>

        <div className="px-4 grid grid-cols-2 gap-3 mb-4">
          {SHAPES.map(s => {
            const picked = towerPicks.has(s.name)
            const isCorrect = TOWER_QUESTION.answer.includes(s.name)
            const showResult = towerChecked
            return (
              <motion.button key={s.name}
                data-tower-shape={s.name}
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  if (towerChecked) return
                  setTowerPicks(prev => {
                    const next = new Set(prev)
                    if (next.has(s.name)) next.delete(s.name)
                    else next.add(s.name)
                    return next
                  })
                }}
                className="p-4 rounded-3xl flex flex-col items-center gap-2 shadow-lg"
                style={{
                  background: showResult
                    ? isCorrect ? '#D1FAE5' : picked ? '#FEE2E2' : theme.card
                    : picked ? `${s.colour}30` : theme.card,
                  border: `3px solid ${showResult
                    ? isCorrect ? '#22C55E' : picked ? '#EF4444' : theme.secondary
                    : picked ? s.colour : theme.secondary}`,
                }}>
                <div className="text-5xl">{s.emoji}</div>
                <p className="font-bubble text-sm" style={{ color: theme.text }}>{s.name}</p>
                {showResult && (
                  <span className="text-lg">{isCorrect ? '✅' : picked ? '❌' : '—'}</span>
                )}
              </motion.button>
            )
          })}
        </div>

        {!towerChecked ? (
          <div className="mx-4">
            {towerFeedback && <p className="mb-3 rounded-2xl bg-amber-100 px-4 py-3 text-center font-round font-bold text-amber-900">💡 {towerFeedback}</p>}
          <motion.button whileTap={{ scale: 0.9 }}
            onClick={() => { setTowerFeedback(''); checkTower() }}
            disabled={towerPicks.size === 0}
            className="w-full py-4 rounded-2xl font-bubble text-white text-xl disabled:opacity-40 shadow-lg"
            style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
            Check My Tower! 🏗️
          </motion.button>
          </div>
        ) : (
          <div className="mx-4 flex flex-col gap-3">
            <div className="p-4 rounded-2xl text-center"
              style={{ background: theme.card }}>
              <p className="font-bubble text-lg" style={{ color: theme.text }}>
                {[...towerPicks].every(p => TOWER_QUESTION.answer.includes(p)) &&
                 TOWER_QUESTION.answer.every(a => towerPicks.has(a))
                  ? '🎉 Perfect tower base!'
                  : '💡 The flat-bottomed shapes make the best base!'}
              </p>
              <p className="font-round text-sm opacity-70 mt-1" style={{ color: theme.text }}>
                {TOWER_QUESTION.answer.join(', ')} — flat bottoms and flat tops help us stack!
              </p>
            </div>
            {towerPerfect && <AdventureCompleteBanner icon="🏗️" />}
            <motion.button whileTap={{ scale: 0.9 }} onClick={towerPerfect ? leave : () => enterMode('menu')}
              className="py-4 rounded-2xl font-bubble text-white text-lg shadow-lg"
              style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}>
              {towerPerfect ? 'Return to Treasure Map →' : 'Back to Menu 🏠'}
            </motion.button>
          </div>
        )}
      </div>
    )
  }

  return null
}
