import { COLLECTION_ADVENTURES, normalizeCollection, nextAdventure } from './collectionAdventure.js'
import { normalizePicnicProgress } from './picnicProgress.js'
import { PRACTICE_ACTIVITIES, normalizePractice, practiceRounds } from './foundationPractice.js'
import { normalizeMarket } from './marketMission.js'
import { FLOAT_OBJECTS, normalizeFloatDiscovery } from './floatDiscovery.js'
import { SHADOW_ROUNDS, SHADOW_HOME_PROMPT, normalizeShadowDiscovery, validShadowObservations } from './shadowDiscovery.js'
import { MIX_ROUNDS, MIX_HOME_PROMPT, MIX_TOTAL, normalizeMixingLab, validMixObservations } from './mixingLab.js'
import { normalizeStoryAdventure, STORY_ADVENTURE_TITLE, STORY_HOME_PROMPT } from './storyAdventure.js'

const picnic = { title: 'The Picnic', idea: 'Match one plate to each friend in different arrangements.', prompt: 'At dinner, ask your child to put one spoon beside each plate. How could you check everyone has one?' }
export function parentLearningSnapshot(progress = {}, ageGroup = 'early') {
  const ids = ageGroup === 'toddler' ? ['tiny'] : ageGroup === 'junior' ? ['market'] : ['picnic', 'basket', 'snacks', 'picnic-sharing']
  const entries = ids.map(id => {
    const saved = id === 'picnic' ? normalizePicnicProgress(progress.picnic) : id === 'market' ? normalizeMarket(progress.marketMission) : normalizeCollection(progress.collectionAdventures?.[id], id)
    const config = id === 'picnic' ? picnic : id === 'market' ? { title: 'The picnic budget', idea: 'Plan four fruits and four drinks within 12 pretend coins, then check cost and change.', prompt: 'Make a pretend shop together. Plan for two people using six counters. What could you choose?' } : COLLECTION_ADVENTURES[id]
    return { id, ...config, ...saved }
  })
  if (ageGroup === 'early') {
    const saved = normalizeFloatDiscovery(progress.floatDiscovery)
    const first = (Array.isArray(progress.sessions) ? progress.sessions : []).find(s => s.module === 'float-discovery' && s.activityId === 'float-discovery-first')
    const report = first && normalizeFloatDiscovery({ round: 3, phase: 'complete', observations: first.observations }).phase === 'complete' ? first : null
    entries.push({ id: 'float', title: 'Will it float?', idea: 'Predict and observe floating and sinking, then compare the same clay as a ball and a hollow boat.', prompt: 'Ask: What changed when Bumi made the clay into a boat? With a grown-up, try shaping modelling clay over a shallow bowl of water. Can you keep water out of your boat?', updatedAt: Math.max(saved.updatedAt, Number(report?.date) || 0), state: { ...saved, report } })
  }
  if (ageGroup === 'early') {
    const saved = normalizeShadowDiscovery(progress.shadowDiscovery)
    const first = (Array.isArray(progress.sessions) ? progress.sessions : []).find(s => s?.module === 'shadow-discovery' && s.activityId === 'shadow-discovery-first' && s.observations?.length === 3 && validShadowObservations(s.observations))
    entries.push({ id: 'shadow', title: 'How can we change a shadow?', idea: 'Keep a card still and change its shadow by moving a torch, then switching the light off.', prompt: SHADOW_HOME_PROMPT, updatedAt: Math.max(saved.updatedAt, Number(first?.date) || 0), state: { ...saved, report: first || null } })
  }
  if (ageGroup === 'early') {
    const saved = normalizeMixingLab(progress.mixingLab)
    const first = (Array.isArray(progress.sessions) ? progress.sessions : []).find(s => s?.module === 'mixing-lab' && s.activityId === 'mixing-lab-first' && s.observations?.length === MIX_TOTAL && validMixObservations(s.observations))
    entries.push({ id: 'mix', title: 'What happens when we mix them?', idea: 'Predict, then watch five drawn reactions: fizzing, a colour change, a foam fountain, dry-ice clouds and sodium in water.', prompt: MIX_HOME_PROMPT, updatedAt: Math.max(saved.updatedAt, Number(first?.date) || 0), state: { ...saved, report: first || null } })
  }
  if (ageGroup === 'early') {
    entries.push(...Object.entries(PRACTICE_ACTIVITIES).map(([id, config]) => {
      const state = normalizePractice(progress.foundationPractice?.[id], id)
      return { id, ...config, state, updatedAt: Math.max(state.updatedAt, state.report?.at || 0) }
    }))
  }
  if (ageGroup === 'early') {
    const state = normalizeStoryAdventure(progress.storyAdventure)
    entries.push({ id: 'story-adventure', title: STORY_ADVENTURE_TITLE, idea: 'Follow Bumi’s shadow mystery through a narrated, animated story.', prompt: STORY_HOME_PROMPT, state, updatedAt: state.updatedAt })
  }
  const active = entries.filter(e => e.updatedAt > 0 || e.state.report).sort((a,b) => b.updatedAt - a.updatedAt)[0]
  const nextId = ageGroup === 'toddler' ? 'tiny' : ageGroup === 'junior' ? 'market' : nextAdventure(progress)
  const next = entries.find(e => e.id === nextId)
  const result = { active: Boolean(active), title: active?.title || entries[0].title, idea: active?.idea || entries[0].idea, prompt: active?.prompt || entries[0].prompt,
    nextTitle: next?.title || 'Sound Pop', nextReason: next?.state.report ? 'Revisit it with a new arrangement or choice.' : next?.updatedAt > 0 ? 'Pick up the saved activity at your child\'s pace.' : 'A short next step to explore together.',
    completed: 'No saved progress in this adventure yet.', help: 'Help use will appear after your child starts.', firstVisit: false }
  if (!active) return result
  const { state } = active
  result.firstVisit = Boolean(state.report)
  if (active.id === 'story-adventure') {
    const record = state.report || state
    result.completed = state.report || state.complete ? 'Reached the end of the 8-scene story.' : `In progress: scene ${state.beat + 1} of 8.`
    result.evidenceTitle = 'How they experienced it'
    result.help = record.mode === 'watch' ? 'Watch & listen mode: the story performed the actions. No child prediction or independent test is claimed.' : `Play mode: ${record.prediction ? `predicted the shadow would get ${record.prediction.toLowerCase()}.` : 'no prediction saved yet.'} Torch movements are illustrated exploration, not evidence of mastery.`
    result.nextTitle = 'Change a shadow'
    result.nextReason = 'Try the separate shadow lab, or make a paper shadow show together.'
  } else if (PRACTICE_ACTIVITIES[active.id]) {
    const results = state.report?.results || state.results
    result.completed = state.report ? `Completed all ${state.report.results.length} practice steps.` : `In progress: ${results.length} of ${practiceRounds(active.id, state.visit).length} steps answered.`
    result.help = `${results.filter(r => r.firstTry).length} answered on the first try without opening the model; ${results.filter(r => r.helped).length} used the model. Listening or adult help is not measured. This does not establish mastery.`
    if (!state.report) {
      result.nextTitle = active.title
      result.nextReason = `Continue in Little Stars → Explore → ${active.title}.`
    }
  } else if (active.id === 'shadow') {
    const observations = state.report?.observations || state.observations
    result.completed = state.report || state.phase === 'complete' ? 'Completed all 3 shadow experiments.' : `In progress: ${observations.length} of 3 shadow experiments observed.`
    result.evidenceTitle = 'Predictions and observations'
    result.help = 'Predictions are not scored. These records show exploration in the illustrated light model.'
    result.observations = observations.map((o,i) => `${SHADOW_ROUNDS[i].action}: predicted ${o.prediction.toLowerCase()}; observed ${SHADOW_ROUNDS[i].result.toLowerCase()}.`)
    if (!state.report && state.phase !== 'complete') {
      result.nextTitle = active.title
      result.nextReason = 'Continue in Little Stars → Explore → Change a shadow.'
    }
  } else if (active.id === 'mix') {
    const observations = state.report?.observations || state.observations
    result.completed = state.report || state.phase === 'complete' ? `Completed all ${MIX_TOTAL} mixing experiments.` : `In progress: ${observations.length} of ${MIX_TOTAL} mixing experiments observed.`
    result.evidenceTitle = 'Predictions and observations'
    result.help = 'Predictions are not scored. The reactions are drawn illustrations; only the kitchen-shelf ones are for trying at home with an adult.'
    result.observations = observations.map((o, i) => `${MIX_ROUNDS[i].first} + ${MIX_ROUNDS[i].second}: predicted ${o.prediction.toLowerCase()}; observed ${MIX_ROUNDS[i].result.toLowerCase()}${MIX_ROUNDS[i].shelf === 'lab' ? ' (lab only)' : ''}.`)
    if (!state.report && state.phase !== 'complete') {
      result.nextTitle = active.title
      result.nextReason = 'Continue in Little Stars → Explore → Mixing Lab.'
    }
  } else if (active.id === 'float') {
    const observations = state.report?.observations || state.observations
    result.completed = state.report || state.phase === 'complete' ? 'Completed all 4 experiments.' : `In progress: ${observations.length} of 4 experiments observed.`
    result.evidenceTitle = 'Predictions and observations'
    result.help = observations.length ? 'Each prediction was made before testing. Predictions are not scored.' : 'Your child has started making a prediction. Observations appear after testing an object.'
    result.observations = observations.map(o => {
      const object = FLOAT_OBJECTS.find(item => item.id === o.id)
      return `${object.label}: predicted ${o.prediction ? 'float' : 'sink'}; observed ${object.floats ? 'floating' : 'sinking'}.`
    })
    if (!state.report && state.phase !== 'complete') {
      result.nextTitle = active.title
      result.nextReason = 'Continue the saved discovery in Little Stars → Explore → Will it float?'
    }
  } else if (active.id === 'market') {
    const evidence = state.report || state
    result.completed = state.report ? `Completed the budget mission: ${state.report.cost} coins spent, ${state.report.left} left.` : `In progress: ${ {plan:'choosing a basket',total:'checking the total',change:'checking coins left',reason:'choosing a reason'}[state.phase] || 'exploring the market' }.`
    const labels = {plan:'basket planning',total:'total cost',change:'coins left'}
    const helped = Object.keys(labels).filter(k => evidence.helped[k]).map(k => labels[k])
    result.help = helped.length ? `Opened working hints for ${helped.join(', ')}.` : 'No working hints opened in this saved record.'
  } else {
    const results = state.report?.results || state.results || []
    const total = active.id === 'picnic' ? 2 : active.rounds.length
    result.completed = state.report ? `Completed ${total} of ${total} rounds.` : `In progress: ${results.length} of ${total} rounds completed.`
    const helped = results.filter(r => r.helped).length
    const currentHelp = !state.report && state.helped && !results.some(r => r.round === state.round)
    result.help = helped || currentHelp ? `Opened the demonstration in ${helped + Number(Boolean(currentHelp))} ${helped + Number(Boolean(currentHelp)) === 1 ? 'round' : 'rounds'}.` : 'No demonstration opened in this saved record.'
  }
  return result
}
