import QuestionFreshness from '../../components/QuestionFreshness.jsx'
import { useQuestionHistory } from '../../hooks/useQuestionHistory.js'
import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from '../../lib/celebrate.js'
import { dailySeedFor } from '../../utils/seededRandom'
import { juniorLevel, pickByLevel } from '../juniorContent.js'
import { MORE_GRAMMAR } from '../juniorQuestionBank.js'
import InteractiveYaagvi, { useYaagviReactions } from '../../components/InteractiveYaagvi'

const TYPE_COLORS = {
  noun:      { bg: '#3B82F6', label: 'Noun',      def: 'a person, place, or thing'        },
  verb:      { bg: '#22C55E', label: 'Verb',      def: 'an action or doing word'           },
  adjective: { bg: '#F59E0B', label: 'Adjective', def: 'a word that describes a noun'     },
  adverb:    { bg: '#EC4899', label: 'Adverb',    def: 'a word that describes a verb'     },
}

// Each question: highlight the TARGET word and ask its type
const QUESTIONS = [
  { sentence: ['The', 'clever', 'fox', 'ran', 'quickly', 'through', 'the', 'forest'], target: 2, type: 'noun'      },
  { sentence: ['She', 'painted', 'a', 'beautiful', 'picture', 'in', 'the', 'art', 'room'], target: 1, type: 'verb' },
  { sentence: ['The', 'enormous', 'elephant', 'drank', 'from', 'the', 'river'], target: 1, type: 'adjective'       },
  { sentence: ['He', 'ran', 'very', 'quickly', 'to', 'catch', 'the', 'bus'], target: 3, type: 'adverb'             },
  { sentence: ['My', 'dog', 'barked', 'loudly', 'at', 'the', 'stranger'], target: 2, type: 'verb'                  },
  { sentence: ['The', 'ancient', 'castle', 'stood', 'on', 'a', 'misty', 'hill'], target: 2, type: 'noun'           },
  { sentence: ['She', 'gently', 'placed', 'the', 'fragile', 'vase', 'down'], target: 1, type: 'adverb'             },
  { sentence: ['The', 'bright', 'sun', 'shone', 'through', 'the', 'window'], target: 1, type: 'adjective'          },
  { sentence: ['They', 'played', 'happily', 'in', 'the', 'garden', 'all', 'day'], target: 2, type: 'adverb'        },
  { sentence: ['The', 'teacher', 'explained', 'the', 'difficult', 'question'], target: 4, type: 'adjective'        },
]

const HARDER_TYPE_COLORS = {
  ...TYPE_COLORS,
  conjunction: { bg: '#6366F1', label: 'Conjunction', def: 'joins two clauses or words' },
  pronoun:     { bg: '#F97316', label: 'Pronoun',     def: 'replaces a noun (he, she, they)' },
  preposition: { bg: '#14B8A6', label: 'Preposition', def: 'shows place or time (on, under, after)' },
}

const HARDER_QUESTIONS = [
  { sentence: ['She', 'ran', 'quickly', 'because', 'she', 'was', 'late'], target: 3, type: 'conjunction' },
  { sentence: ['They', 'played', 'in', 'the', 'garden', 'all', 'afternoon'], target: 2, type: 'preposition' },
  { sentence: ['He', 'won', 'the', 'race', 'although', 'he', 'fell'], target: 4, type: 'conjunction' },
  { sentence: ['She', 'left', 'her', 'bag', 'under', 'the', 'desk'], target: 4, type: 'preposition' },
  { sentence: ['Tom', 'and', 'she', 'went', 'to', 'the', 'park'], target: 2, type: 'pronoun' },
  { sentence: ['We', 'stayed', 'inside', 'because', 'it', 'was', 'raining'], target: 3, type: 'conjunction' },
  { sentence: ['They', 'hid', 'the', 'treasure', 'beneath', 'the', 'old', 'tree'], target: 4, type: 'preposition' },
  { sentence: ['He', 'passed', 'the', 'ball', 'to', 'her', 'quickly'], target: 5, type: 'pronoun' },
  { sentence: ['She', 'studied', 'hard', 'so', 'that', 'she', 'could', 'pass'], target: 3, type: 'conjunction' },
  { sentence: ['The', 'cat', 'sat', 'on', 'the', 'warm', 'mat'], target: 3, type: 'preposition' },
]

const shuffleTypes = (correct, harder = false) => {
  const all = Object.keys(harder ? HARDER_TYPE_COLORS : TYPE_COLORS)
  const opts = [correct, ...all.filter(t => t !== correct).sort(() => Math.random() - 0.5).slice(0, 3)]
  return opts.sort(() => Math.random() - 0.5)
}

// Level 1 is the four basic word classes. Level 2 (fourth play) adds
// conjunctions, pronouns and prepositions. Level 3 (seventh play) adds the
// same word doing different jobs, which has to be read in its sentence.
const memoryKey = question => `${question.sentence.join(' ')}|${question.target}`
function getQuestions(played, history) {
  const level = juniorLevel(played)
  const pool = [
    ...QUESTIONS.map(question => ({ ...question, level: 1 })),
    ...HARDER_QUESTIONS.map(question => ({ ...question, level: 2 })),
    ...MORE_GRAMMAR,
  ]
  const questions = pickByLevel(pool, { played, seed: dailySeedFor('grammar'), size: level === 1 ? 10 : 12, keyOf: memoryKey, history, moduleId: 'junior-grammar' })
  return { questions, harder: level > 1 }
}

export default function GrammarModule({ theme, onDone, onBack, played = 0, progress = {}, update }) {
  const [{ questions, harder }] = useState(() => getQuestions(played,progress.learningHistory))
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [wordExplored, setWordExplored] = useState(false)
  const [opts] = useState(() => questions.map(qq => shuffleTypes(qq.type, harder)))
  const typeColors = harder ? HARDER_TYPE_COLORS : TYPE_COLORS
  const curr = questions[q]
  const recordQuestion=useQuestionHistory('junior-grammar',curr?memoryKey(curr):null,update)
  const lockedRef = useRef(false)
  const completedRef = useRef(false)
  const missedRef = useRef(false)
  const timersRef = useRef([])

  const { reaction: yaagviReaction, react: reactYaagvi } = useYaagviReactions({
    activityKey: q,
    active: !feedback && q < questions.length,
  })

  useEffect(() => () => { timersRef.current.forEach(clearTimeout); timersRef.current = [] }, [])

  useEffect(() => {
    reactYaagvi('question')
    setWordExplored(false)
  }, [q, reactYaagvi])

  const handle = (type) => {
    if (lockedRef.current || completedRef.current) return
    lockedRef.current = true
    const correct = type === curr.type
    recordQuestion({firstTry:correct&&!missedRef.current})
    const ns = score + (correct && !missedRef.current ? 1 : 0)
    setScore(ns)
    if (!correct) missedRef.current = true
    if (correct) confetti({ particleCount: 45, spread: 65, origin: { x: 0.5, y: 0.4 } })
    reactYaagvi(correct ? 'correct' : 'wrong', correct ? { streak: ns % 3 === 0 ? 3 : 1 } : { attempt: 1 })
    setFeedback({ correct, type: correct ? curr.type : null })
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter(t => t !== id)
      setFeedback(null)
      if (!correct) {
        lockedRef.current = false
        return
      }
      if (q + 1 >= questions.length) {
        completedRef.current = true
        reactYaagvi('complete')
        onDone(ns, questions.length, { questions })
      } else {
        setQ(q + 1)
        missedRef.current = false
        lockedRef.current = false
      }
    }, 1300)
    timersRef.current.push(id)
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: theme.bg }}>
      <div className="flex items-center gap-3 px-5 pt-safe pt-4 pb-3" style={{ background: theme.headerBg }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="font-round text-white/60 text-sm">← Back</motion.button>
        <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ background: theme.accent, width: `${(q / questions.length) * 100}%` }} />
        </div>
        <span className="font-round text-white/60 text-sm">{q + 1}/{questions.length}</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-5 gap-6">
        <InteractiveYaagvi reaction={yaagviReaction} placement="strip" className="max-w-sm" />
        <QuestionFreshness moduleId="junior-grammar" ids={questions.map(memoryKey)} progress={progress}/>
        <p className="font-round text-white/60 text-sm text-center">Move the glowing word, then choose the job it does.</p>

        {/* Sentence with highlighted target word */}
        <div data-testid="grammar-word-lab" className="w-full max-w-sm rounded-3xl p-4 [perspective:900px]" style={{ background: theme.card, border: `1px solid ${theme.primary}40`, boxShadow: 'inset 0 -10px 24px rgba(0,0,0,.18), 0 16px 30px rgba(0,0,0,.16)' }}>
          <p className="font-round text-white text-lg leading-relaxed text-center flex flex-wrap justify-center gap-2">
            {curr.sentence.map((word, i) => (
              i === curr.target
                ? <motion.span key={i}
                    data-testid="grammar-target-block"
                    role="button"
                    tabIndex={0}
                    aria-label={`Move the highlighted word ${word}`}
                    drag={!feedback}
                    dragSnapToOrigin
                    dragElastic={.28}
                    onClick={() => setWordExplored(true)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setWordExplored(true)
                      }
                    }}
                    onDragStart={() => setWordExplored(true)}
                    initial={{ opacity: 0, y: 8, rotateX: 12 }}
                    animate={feedback ? { opacity: 1, scale: 1, y: feedback.correct ? -7 : 0, rotateX: 0 } : wordExplored ? { opacity: 1, y: -5, rotateX: -7, scale: 1.06 } : { opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                    transition={{ duration: .28, type: 'spring', stiffness: 340, damping: 24 }}
                    whileDrag={{ scale: 1.14, rotateZ: 3, zIndex: 20 }}
                    className="cursor-grab rounded-lg px-2.5 py-1 font-bubble text-white active:cursor-grabbing"
                    style={{ background: feedback?.correct ? typeColors[curr.type].bg : theme.primary, fontSize: '1.15rem', boxShadow: `0 6px 0 ${feedback?.correct ? typeColors[curr.type].bg : theme.primary}99, 0 10px 18px rgba(0,0,0,.22)`, transformStyle: 'preserve-3d' }}>
                    {word}
                  </motion.span>
                : <motion.span key={i} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-white/80" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .035 }}>{word}</motion.span>
            ))}
          </p>
          <p className="mt-3 text-center font-round text-[11px] font-black text-white/45">{wordExplored ? 'Now match the word to its job below.' : 'Drag or tap the glowing tile.'}</p>
        </div>

        {/* Reference legend */}
        <div className="flex gap-2 flex-wrap justify-center">
          {Object.entries(typeColors).map(([k, v]) => (
            <span key={k} className="font-round text-xs px-2 py-1 rounded-full text-white"
              style={{ background: `${v.bg}50` }}>
              {v.label}: {v.def}
            </span>
          ))}
        </div>

        <AnimatePresence>
          {feedback && (
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className={`px-6 py-3 rounded-2xl font-bubble text-lg text-white ${feedback.correct ? 'bg-green-500/80' : 'bg-orange-500/70'}`}>
              {feedback.correct ? `✓ Yes — it's a ${typeColors[feedback.type].label}!` : '✗ Read the meaning chips and try again'}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
          {opts[q].map(type => (
            <motion.button key={type} data-companion-answer={type === curr.type ? 'correct' : 'wrong'} whileTap={{ scale: 0.88 }} onClick={() => handle(type)}
              className="py-4 px-3 rounded-2xl flex flex-col items-center gap-1"
              style={{
                background: feedback?.correct && type === curr.type
                  ? `${typeColors[type].bg}60`
                  : `${typeColors[type].bg}25`,
                border: feedback?.correct && type === curr.type
                  ? `2px solid ${typeColors[type].bg}`
                  : `2px solid ${typeColors[type].bg}40`,
              }}>
              <span className="font-bubble text-white text-lg">{typeColors[type].label}</span>
              {harder && <span className="font-round text-white/50 text-xs leading-tight text-center">{typeColors[type].def}</span>}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}
