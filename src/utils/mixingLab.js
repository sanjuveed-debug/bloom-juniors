// Bumi's Mixing Lab: five predict-and-watch reactions. Each round names its
// shelf: 'kitchen' can be repeated at home with a grown-up; 'lab' is watched
// here only. Science wording is checked against docs/MIXING_LAB.md.
export const MIX_ROUNDS = [
  { id: 'fizz', shelf: 'kitchen', first: 'vinegar', second: 'baking soda', question: 'What will happen when the vinegar meets the baking soda?', choices: ['Fizz and bubble', 'Nothing'], action: 'Pour in the vinegar', result: 'Fizz and bubble', explanation: 'Bubbles everywhere! Vinegar and baking soda make a gas called carbon dioxide. Every bubble is a little bit of gas escaping.', home: 'Try this at home with a grown-up: a spoon of baking soda in a cup, then a splash of vinegar.' },
  { id: 'cabbage', shelf: 'kitchen', first: 'red cabbage water', second: 'lemon juice', question: 'This purple water came from a red cabbage. What will lemon juice do to it?', choices: ['Change colour', 'Stay purple'], action: 'Squeeze in the lemon', result: 'Turns pink', explanation: 'It turned pink! Lemon juice is an acid. Red cabbage water changes colour when an acid is added, so it works like a colour detector.', home: 'Try this at home with a grown-up: soak chopped red cabbage in warm water, then add a squeeze of lemon.' },
  { id: 'foam', shelf: 'lab', first: 'hydrogen peroxide', second: 'yeast', question: 'Scientists mix strong hydrogen peroxide with soap and yeast. What will happen?', choices: ['Foam shoots up', 'It goes quiet'], action: 'Add the yeast', result: 'Foam shoots up', explanation: 'A foam fountain! Yeast helps hydrogen peroxide break apart into water and oxygen gas very fast. The soap traps the oxygen as foam, and the bottle gets warm.', home: 'Only for scientists with strong peroxide. A grown-up can look up a gentle kitchen version.' },
  { id: 'dryice', shelf: 'lab', first: 'warm water', second: 'dry ice', question: 'Dry ice is colder than any freezer. What happens when it goes into warm water?', choices: ['White clouds', 'Nothing'], action: 'Drop in the dry ice', result: 'White clouds', explanation: 'Clouds poured out! Dry ice is frozen carbon dioxide. It turns straight into gas, and the cold makes water in the air form a fog. It looks like smoke, but it is a cloud of tiny water drops.', home: 'Only for scientists wearing thick gloves. Dry ice is so cold it can hurt skin.' },
  { id: 'sodium', shelf: 'lab', first: 'water', second: 'a bead of sodium', question: 'Sodium is a soft, silver metal. What will it do in a bowl of water?', choices: ['Fizz and flame', 'Sink quietly'], action: 'Drop in the sodium', result: 'Fizz and flame', explanation: 'It raced across the water, fizzed and burst into a yellow flame! Sodium reacts very fast with water. That makes hydrogen gas and heat, and the heat lights the gas.', home: 'Only for scientists behind a safety screen. Never at home.' },
]
export const MIX_HOME_PROMPT = 'With a grown-up, put a spoon of baking soda in a cup and add a splash of vinegar. Before you pour, make a prediction together: what will you see, hear and feel?'
export const MIX_TOTAL = MIX_ROUNDS.length
export const newMixingLab = () => ({ round: 0, phase: 'predict', prediction: null, observations: [], updatedAt: 0 })
export function validMixObservations(value) {
  return Array.isArray(value) && value.length <= MIX_TOTAL && value.every((o, i) => o?.id === MIX_ROUNDS[i].id && MIX_ROUNDS[i].choices.includes(o.prediction))
}
export function normalizeMixingLab(value) {
  if (!value || !Number.isInteger(value.round) || value.round < 0 || value.round >= MIX_TOTAL || !validMixObservations(value.observations)) return newMixingLab()
  const { round, phase, prediction, observations } = value
  if (!['predict', 'mix', 'observe', 'complete'].includes(phase)) return newMixingLab()
  const count = phase === 'complete' ? MIX_TOTAL : round + (phase === 'observe' ? 1 : 0)
  if (observations.length !== count || (phase === 'complete' && round !== MIX_TOTAL - 1) || (phase !== 'predict' && !MIX_ROUNDS[round].choices.includes(prediction))) return newMixingLab()
  return { round, phase, prediction: phase === 'predict' ? null : prediction, observations, updatedAt: Number(value.updatedAt) || 0 }
}
export function applyMixingLab(progress, action, at = Date.now()) {
  let state = normalizeMixingLab(progress.mixingLab)
  const item = MIX_ROUNDS[state.round]
  if (action.type === 'REPLAY' && state.phase === 'complete') state = newMixingLab()
  else if (action.type === 'PREDICT' && state.phase === 'predict' && item.choices.includes(action.prediction)) state = { ...state, prediction: action.prediction, phase: 'mix' }
  else if (action.type === 'MIX' && state.phase === 'mix') state = { ...state, phase: 'observe', observations: [...state.observations, { id: item.id, prediction: state.prediction }] }
  else if (action.type === 'NEXT' && state.phase === 'observe') state = state.round === MIX_TOTAL - 1 ? { ...state, phase: 'complete' } : { ...state, round: state.round + 1, phase: 'predict', prediction: null }
  else return progress
  state = { ...state, updatedAt: at }
  const sessions = Array.isArray(progress.sessions) ? progress.sessions : []
  const first = state.phase === 'complete' && !sessions.some(s => s.activityId === 'mixing-lab-first')
  return { ...progress, mixingLab: state, sessions: first ? [...sessions, { date: at, module: 'mixing-lab', activityId: 'mixing-lab-first', title: 'What happens when we mix them?', observations: state.observations, total: MIX_TOTAL, stars: 0, duration: 0 }] : sessions }
}
export function mergeMixingLab(a, b) {
  const left = normalizeMixingLab(a), right = normalizeMixingLab(b)
  return left.updatedAt >= right.updatedAt ? left : right
}
