import { practiceSet } from './practiceContent.js'

// Original Bloom content. These activities support practice, not a reading scheme
// or a claim that a child has mastered a skill. The rounds below are the first
// visit; replays bring new content (see practiceContent.js and practiceRounds).
export const PRACTICE_ACTIVITIES = {
  'reading-practice': {
    title: 'Read and notice', category: 'Stories', symbol: 'Ab', color: 'green',
    idea: 'Read a short story. Find clues and explain your thinking.',
    intro: 'What can a story tell us without saying it directly? Read with a grown-up, or hear the story. Then look for clues.',
    storyTitle: 'The dry seed',
    story: ['Sam puts a seed in a pot. He puts the pot by the window.', 'The soil feels dry. Sam adds a little water.', 'Sam checks the pot each day. A small green shoot appears.', 'Sam smiles. He turns the pot so the shoot has light.'],
    rounds: [
      { id: 'place', prompt: 'Where did Sam put the pot?', choices: ['By the window', 'In a cupboard', 'Under the bed'], answer: 'By the window', explanation: 'The first part says he put the pot by the window.' },
      { id: 'reason', prompt: 'Why did Sam add water?', choices: ['The pot was green', 'The soil was dry', 'He wanted to hide the seed'], answer: 'The soil was dry', explanation: 'The soil felt dry. That clue explains why Sam added water.' },
      { id: 'inference', prompt: 'Why might Sam be smiling?', choices: ['He lost the pot', 'He forgot to check it', 'He saw the seed begin to grow'], answer: 'He saw the seed begin to grow', explanation: 'A green shoot appeared just before Sam smiled. That suggests he was pleased to see it grow.' },
    ],
    prompt: 'Retell the story together: first, next, finally. What would you check before watering a plant?',
  },
  'word-builder': {
    title: 'Build a word', category: 'Sounds', symbol: 'cat', color: 'rose',
    idea: 'Hear a word. Put its letters in order and blend it.',
    intro: 'How do sounds become a word? Listen, say the word slowly, then choose a letter for each sound. Use the model whenever you need it.',
    rounds: [
      { id: 'cat', answer: 'cat', picture: '🐈', clue: 'a pet that meows', letters: ['t', 'm', 'c', 'a'], explanation: 'cat: c, a, t. Say the three sounds, then blend them into cat.' },
      { id: 'map', answer: 'map', picture: '🗺️', clue: 'a picture that shows places', letters: ['p', 'a', 's', 'm'], explanation: 'map: m, a, p. Say the three sounds, then blend them into map.' },
      { id: 'sun', answer: 'sun', picture: '☀️', clue: 'the star that lights our daytime sky', letters: ['n', 's', 'a', 'u'], explanation: 'sun: s, u, n. Say the three sounds, then blend them into sun.' },
      { id: 'hen', answer: 'hen', picture: '🐔', clue: 'a female chicken', letters: ['e', 'n', 'h', 't'], explanation: 'hen: h, e, n. Say the three sounds, then blend them into hen.' },
    ],
    prompt: 'Say cat slowly together. Let your child point to one finger for each sound, then write its letters on paper.',
  },
  'number-bonds': {
    title: 'Make five and ten', category: 'Numbers', symbol: '5+5', color: 'ochre',
    idea: 'Fill the spaces. See how two parts make a whole.',
    intro: 'How many more counters will fill a frame? Start with five spaces, then try ten. The two parts together make the whole.',
    rounds: [
      { id: 'five-two', whole: 5, part: 2, answer: 3 },
      { id: 'five-four', whole: 5, part: 4, answer: 1 },
      { id: 'ten-three', whole: 10, part: 3, answer: 7 },
      { id: 'ten-zero', whole: 10, part: 0, answer: 10 },
      { id: 'ten-full', whole: 10, part: 10, answer: 0 },
    ],
    prompt: 'Draw ten boxes on paper. Colour some, then ask how many are left. Can you find a different pair that still makes ten?',
  },
}

export const PRACTICE_IDS = Object.keys(PRACTICE_ACTIVITIES)

// Each replay is a new "visit" with its own rounds; see practiceContent.js.
export const practiceRounds = (id, visit = 0) => practiceSet(id, visit, PRACTICE_ACTIVITIES[id]?.rounds || []).rounds
const visitOf = value => Math.max(0, Math.min(9999, Math.floor(Number(value) || 0)))
const validResults = (results, rounds) => Array.isArray(results) ? results.filter((r, i) =>
  r?.id === rounds[i]?.id && typeof r.firstTry === 'boolean' && typeof r.helped === 'boolean').map(r => ({ id: r.id, firstTry: r.firstTry, helped: r.helped })) : []

export function normalizePractice(saved = {}, id) {
  const source = saved && typeof saved === 'object' ? saved : {}
  const visit = visitOf(source.visit)
  const rounds = practiceRounds(id, visit)
  const total = rounds.length
  const results = validResults(source.results, rounds)
  const reportVisit = visitOf(source.report?.visit)
  const reportRounds = practiceRounds(id, reportVisit)
  const reportResults = validResults(source.report?.results, reportRounds)
  const report = reportResults.length === reportRounds.length && Number(source.report?.at) > 0 ? { at: Number(source.report.at), results: reportResults, visit: reportVisit } : null
  const complete = source.phase === 'complete' && results.length === total
  const review = results.length > 0 && (source.phase === 'review' || (!complete && results.length === total))
  return {
    phase: complete ? 'complete' : review ? 'review' : source.phase === 'try' ? 'try' : 'intro',
    results, round: complete ? total - 1 : review ? results.length - 1 : results.length,
    attempts: Math.max(0, Number(source.attempts) || 0), helped: Boolean(source.helped),
    updatedAt: Math.max(0, Number(source.updatedAt) || 0), report, visit,
  }
}

export function applyPractice(progress, id, action, at = Date.now()) {
  if (!PRACTICE_ACTIVITIES[id]) return progress
  const previous = normalizePractice(progress.foundationPractice?.[id], id)
  const rounds = practiceRounds(id, previous.visit)
  let state = { ...previous }
  if (action.type === 'START' && state.phase === 'intro') state.phase = 'try'
  else if (action.type === 'HELP' && state.phase === 'try') state.helped = true
  else if (action.type === 'ANSWER' && state.phase === 'try') {
    const round = rounds[state.round]
    if (action.value !== round.answer) state.attempts++
    else {
      state.results = [...state.results, { id: round.id, firstTry: state.attempts === 0 && !state.helped, helped: state.helped }]
      state.phase = 'review'
    }
  } else if (action.type === 'NEXT' && state.phase === 'review') {
    state.phase = state.results.length === rounds.length ? 'complete' : 'try'
    state.attempts = 0; state.helped = false
    if (state.phase === 'complete' && !state.report) state.report = { at, results: state.results, visit: state.visit }
  } else if (action.type === 'REPLAY' && state.phase === 'complete') {
    state = { ...state, phase: 'intro', results: [], attempts: 0, helped: false, visit: visitOf(state.visit + 1) }
  } else return progress
  // Keep the final answer in the review phase until the child chooses Finish.
  const entry = { ...state, updatedAt: at }
  const firstCompletion = state.phase === 'complete' && !previous.report
  return {
    ...progress,
    foundationPractice: { ...progress.foundationPractice, [id]: entry },
    ...(firstCompletion ? { sessions: [...(progress.sessions || []), { module: id, activityId: `${id}-first`, date: at, total: 0, correct: 0, stars: 0, unscored: true }].slice(-50) } : {}),
  }
}

export function mergeFoundationPractice(local = {}, cloud = {}) {
  return Object.fromEntries(PRACTICE_IDS.map(id => {
    const a = normalizePractice(local?.[id], id), b = normalizePractice(cloud?.[id], id)
    const newest = a.updatedAt >= b.updatedAt ? a : b
    const reports = [a.report, b.report].filter(Boolean).sort((x, y) => x.at - y.at)
    return [id, { ...newest, report: reports[0] || null }]
  }))
}
