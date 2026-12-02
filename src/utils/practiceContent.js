import { mulberry32, seededShuffle } from './seededRandom.js'

// Content for the three Little Stars practice activities on each visit.
// Visit 0 is the original lesson. Every replay ("visit") brings new words,
// new number bonds or a new story, and from the fourth visit (and again from
// the seventh) the practice steps up, as in the 3-4 and 7-9 games.
// Rounds depend only on the activity and the visit number, never the date,
// so a saved half-finished visit rebuilds the same questions after a reload.
// Original Bloom content, written for practice; not a reading scheme.

export const practiceLevel = (visit = 0) => visit < 3 ? 1 : visit < 6 ? 2 : 3

function seedFor(id, visit) {
  let h = 2166136261
  for (const ch of `${id}:${visit}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0
  return h
}

// ── Build a word ────────────────────────────────────────────────────────────
// Every word has distinct letters, so each letter is one button.
const CVC_WORDS = [
  ['dog', '🐕', 'a pet that barks'], ['pig', '🐖', 'a farm animal that oinks'], ['bus', '🚌', 'a big vehicle that carries lots of people'],
  ['bed', '🛏️', 'where you sleep at night'], ['fox', '🦊', 'a wild animal with a bushy tail'], ['hat', '🎩', 'you wear it on your head'],
  ['bag', '👜', 'you carry things in it'], ['box', '📦', 'you can pack things inside it'], ['web', '🕸️', 'a spider spins it'],
  ['rat', '🐀', 'a small animal with a long tail'], ['leg', '🦵', 'you walk and run on it'], ['bat', '🦇', 'an animal that flies at night'],
  ['van', '🚐', 'a vehicle that carries things'], ['bug', '🐛', 'a tiny crawling creature'], ['ten', '🔟', 'the number after nine'],
  ['pen', '🖊️', 'you write with it'], ['net', '🥅', 'it catches the ball in a goal'],
]
const LONGER_WORDS = [
  ['frog', '🐸', 'it hops and says ribbit'], ['flag', '🚩', 'it flies on a pole'], ['drum', '🥁', 'you tap it to make music'],
  ['crab', '🦀', 'it walks sideways on the beach'], ['hand', '✋', 'it has five fingers'], ['milk', '🥛', 'a white drink'],
  ['gift', '🎁', 'a present wrapped up for you'], ['swim', '🏊', 'what you do in a pool'], ['clap', '👏', 'put your hands together to make this sound'],
]
const VOWELS = ['a', 'e', 'i', 'o', 'u']
const CONSONANTS = ['b', 'c', 'd', 'f', 'g', 'h', 'l', 'm', 'n', 'p', 'r', 's', 't']

function wordRound([answer, picture, clue], distractors, rng) {
  const letters = answer.split('')
  // A different vowel is the hardest distractor: the child must hear the middle sound.
  const pool = [...VOWELS.filter(v => !letters.includes(v)), ...CONSONANTS.filter(c => !letters.includes(c))]
  const extra = []
  const vowel = VOWELS.filter(v => !letters.includes(v))[Math.floor(rng() * 4)]
  if (distractors > 1 && vowel) extra.push(vowel)
  while (extra.length < distractors) {
    const pick = pool[Math.floor(rng() * pool.length)]
    if (!extra.includes(pick)) extra.push(pick)
  }
  const shuffled = seededShuffle([...letters, ...extra], Math.floor(rng() * 2 ** 32))
  // Never show the letters already in the right order.
  if (shuffled.slice(0, letters.length).join('') === answer) shuffled.push(shuffled.shift())
  return { id: answer, answer, picture, clue, letters: shuffled, explanation: `${answer}: ${letters.join(', ')}. Say the ${letters.length} sounds, then blend them into ${answer}.` }
}

function rotate(list, start, count) {
  return Array.from({ length: count }, (_, i) => list[(start + i) % list.length])
}

function wordBuilderRounds(visit) {
  const rng = mulberry32(seedFor('word-builder', visit))
  const level = practiceLevel(visit)
  const order = seededShuffle(CVC_WORDS, seedFor('word-builder-order', 0))
  if (level === 1) return rotate(order, (visit - 1) * 4, 4).map(word => wordRound(word, 1, rng))
  if (level === 2) return rotate(order, 8 + (visit - 3) * 5, 5).map(word => wordRound(word, 2, rng))
  const longer = seededShuffle(LONGER_WORDS, seedFor('word-builder-longer', 0))
  return [...rotate(order, visit * 2, 2).map(word => wordRound(word, 2, rng)), ...rotate(longer, (visit - 6) * 3, 3).map(word => wordRound(word, 2, rng))]
}

// ── Make five and ten ───────────────────────────────────────────────────────
function numberBondRounds(visit) {
  const rng = mulberry32(seedFor('number-bonds', visit))
  const level = practiceLevel(visit)
  const wholes = level === 1 ? [5, 10] : level === 2 ? [10, 10, 5] : [6, 7, 8, 9, 10]
  const count = level === 1 ? 5 : 6
  const rounds = [], seen = new Set()
  // One empty or full frame each visit keeps 0 in the idea of a whole.
  const edge = rng() < 0.5 ? 'zero' : 'full'
  for (let tries = 0; rounds.length < count && tries < 200; tries++) {
    const whole = wholes[Math.floor(rng() * wholes.length)]
    let part = rounds.length === 0
      ? (edge === 'zero' ? 0 : whole)
      : 1 + Math.floor(rng() * (whole - 1))
    const id = `w${whole}-p${part}`
    if (seen.has(id)) continue
    seen.add(id)
    rounds.push({ id, whole, part, answer: whole - part })
  }
  // Start with a gentle one; the edge case comes later.
  return [...rounds.slice(1), rounds[0]]
}

// ── Read and notice ─────────────────────────────────────────────────────────
// Each story: a fact to find, a reason in the text, and a clue to infer from.
// From the seventh visit a fourth question asks what the story teaches.
export const PRACTICE_STORIES = [
  { id: 'seed', title: 'The dry seed', picture: '🌱', invitation: 'What will happen to Sam’s seed?', discovery: 'You found clues in Sam’s story.',
    lines: ['Sam puts a seed in a pot. He puts the pot by the window.', 'The soil feels dry. Sam adds a little water.', 'Sam checks the pot each day. A small green shoot appears.', 'Sam smiles. He turns the pot so the shoot has light.'],
    rounds: [
      { id: 'place', prompt: 'Where did Sam put the pot?', choices: ['By the window', 'In a cupboard', 'Under the bed'], answer: 'By the window', explanation: 'The first part says he put the pot by the window.' },
      { id: 'reason', prompt: 'Why did Sam add water?', choices: ['The pot was green', 'The soil was dry', 'He wanted to hide the seed'], answer: 'The soil was dry', explanation: 'The soil felt dry. That clue explains why Sam added water.' },
      { id: 'inference', prompt: 'Why might Sam be smiling?', choices: ['He lost the pot', 'He forgot to check it', 'He saw the seed begin to grow'], answer: 'He saw the seed begin to grow', explanation: 'A green shoot appeared just before Sam smiled. That suggests he was pleased to see it grow.' },
    ],
    deep: { id: 'idea', prompt: 'What does a seed need to grow, from this story?', choices: ['Water and light', 'A dark cupboard', 'Nothing at all'], answer: 'Water and light', explanation: 'Sam gave the seed water and kept it by the window for light. Then it grew.' },
    prompt: 'Retell the story together: first, next, finally. What would you check before watering a plant?' },
  { id: 'sandcastle', title: 'The sandcastle', picture: '🏖️', invitation: 'What will happen to Omar’s castle?', discovery: 'You found clues in Omar’s beach story.',
    lines: ['Omar builds a sandcastle near the sea.', 'He uses wet sand, because dry sand falls down.', 'A big wave rolls up the beach. Splash!', 'Omar builds his next castle further from the water.'],
    rounds: [
      { id: 'place', prompt: 'Where did Omar build his castle?', choices: ['Near the sea', 'In his bedroom', 'On a bus'], answer: 'Near the sea', explanation: 'The story begins: Omar builds a sandcastle near the sea.' },
      { id: 'reason', prompt: 'Why did Omar use wet sand?', choices: ['It is a nicer colour', 'Dry sand falls down', 'The sea told him to'], answer: 'Dry sand falls down', explanation: 'The story says he uses wet sand because dry sand falls down.' },
      { id: 'inference', prompt: 'Why did Omar build further from the water?', choices: ['So the waves cannot reach it', 'Because he was tired', 'To hide it from his friends'], answer: 'So the waves cannot reach it', explanation: 'A wave splashed up the beach. Moving away from the water keeps the next castle safe.' },
    ],
    deep: { id: 'idea', prompt: 'What did Omar find out?', choices: ['Waves can wash sand away', 'Sand is always dry', 'Castles can swim'], answer: 'Waves can wash sand away', explanation: 'The wave reached his castle, so he learned to build where the water does not come.' },
    prompt: 'Build something with sand, blocks or cushions. What makes it stand up? What makes it fall?' },
  { id: 'cat', title: 'The hungry cat', picture: '🐈', invitation: 'What does Lily’s cat want?', discovery: 'You found clues in the cat story.',
    lines: ['Lily’s cat sits next to its empty bowl.', 'It meows and looks up at Lily.', 'Lily fills the bowl with food.', 'The cat eats every bit, then curls up for a nap.'],
    rounds: [
      { id: 'place', prompt: 'Where does the cat sit?', choices: ['Next to its empty bowl', 'On the roof', 'In the bath'], answer: 'Next to its empty bowl', explanation: 'The first line tells us the cat sits next to its empty bowl.' },
      { id: 'reason', prompt: 'Why did Lily fill the bowl?', choices: ['The cat was hungry', 'The bowl was dirty', 'The cat was asleep'], answer: 'The cat was hungry', explanation: 'The bowl was empty and the cat meowed at Lily. Those clues tell us it was hungry.' },
      { id: 'inference', prompt: 'How does the cat feel at the end?', choices: ['Full and sleepy', 'Scared', 'Very hungry'], answer: 'Full and sleepy', explanation: 'It ate every bit and curled up for a nap, so it is full and sleepy.' },
    ],
    deep: { id: 'idea', prompt: 'How did the cat tell Lily what it needed?', choices: ['It meowed and looked at her', 'It wrote a note', 'It turned on the light'], answer: 'It meowed and looked at her', explanation: 'Animals cannot talk, but the cat showed Lily with a meow and a look by its bowl.' },
    prompt: 'How do you show someone you are hungry, tired or happy without words? Try it together.' },
  { id: 'rain', title: 'Rain at the market', picture: '☔', invitation: 'What will Zara do in the rain?', discovery: 'You found clues in Zara’s rainy day.',
    lines: ['Zara and Dad walk to the market.', 'Dark clouds fill the sky. Drops start to fall.', 'Dad opens his umbrella.', 'Zara jumps in a puddle and laughs.'],
    rounds: [
      { id: 'place', prompt: 'Where are Zara and Dad going?', choices: ['To the market', 'To the beach', 'To bed'], answer: 'To the market', explanation: 'The first line says they walk to the market.' },
      { id: 'reason', prompt: 'Why did Dad open his umbrella?', choices: ['It started to rain', 'It was very sunny', 'He wanted to dance'], answer: 'It started to rain', explanation: 'Dark clouds came and drops started to fall, so Dad opened his umbrella.' },
      { id: 'inference', prompt: 'Why might Zara laugh?', choices: ['She likes splashing in puddles', 'She lost her shoe', 'She is cross'], answer: 'She likes splashing in puddles', explanation: 'She laughs right after jumping in a puddle, so the splash made her happy.' },
    ],
    deep: { id: 'idea', prompt: 'What clue showed rain was coming?', choices: ['Dark clouds', 'A rainbow first', 'A cat meowing'], answer: 'Dark clouds', explanation: 'Dark clouds filled the sky before the drops fell. Dark clouds often bring rain.' },
    prompt: 'Look at the sky together. What clues tell you what the weather might do next?' },
  { id: 'tower', title: 'The wobbly tower', picture: '🧱', invitation: 'Will Ben’s tower stand up?', discovery: 'You found clues in Ben’s building story.',
    lines: ['Ben builds a tower with blocks.', 'He puts the biggest block right on top.', 'The tower wobbles, then falls down.', 'Ben builds again with the big blocks at the bottom.'],
    rounds: [
      { id: 'place', prompt: 'What did Ben build with?', choices: ['Blocks', 'Sand', 'Paper'], answer: 'Blocks', explanation: 'The first line says Ben builds a tower with blocks.' },
      { id: 'reason', prompt: 'Why did the tower fall?', choices: ['The biggest block was on top', 'The cat pushed it', 'It was raining'], answer: 'The biggest block was on top', explanation: 'Ben put the biggest block on top, then the tower wobbled and fell.' },
      { id: 'inference', prompt: 'Why did Ben put the big blocks at the bottom?', choices: ['To make the tower steady', 'To make it fall', 'Because they were red'], answer: 'To make the tower steady', explanation: 'Big blocks underneath give the tower a strong base, so it does not wobble.' },
    ],
    deep: { id: 'idea', prompt: 'What did Ben do when his tower fell?', choices: ['He tried a new way', 'He gave up', 'He cried all day'], answer: 'He tried a new way', explanation: 'Ben built again and changed where the big blocks went. Trying again with a new idea is how builders learn.' },
    prompt: 'Build a tower together. Put a big block on top, then at the bottom. Which tower is steadier?' },
  { id: 'lolly', title: 'The ice lolly', picture: '🍦', invitation: 'What will happen to Aisha’s ice lolly?', discovery: 'You found clues in Aisha’s sunny day.',
    lines: ['Aisha has an orange ice lolly.', 'The sun is very hot today.', 'Sticky drips run down her hand.', 'Aisha eats the lolly quickly.'],
    rounds: [
      { id: 'place', prompt: 'What colour is Aisha’s lolly?', choices: ['Orange', 'Blue', 'Green'], answer: 'Orange', explanation: 'The first line says Aisha has an orange ice lolly.' },
      { id: 'reason', prompt: 'Why did the lolly drip?', choices: ['The hot sun was melting it', 'It was too cold', 'Aisha squeezed it'], answer: 'The hot sun was melting it', explanation: 'The sun was very hot. Heat melts ice, so the lolly dripped.' },
      { id: 'inference', prompt: 'Why did Aisha eat it quickly?', choices: ['Before it melted away', 'Because it tasted bad', 'To give it to a friend'], answer: 'Before it melted away', explanation: 'It was dripping in the sun, so eating it quickly stops it melting away.' },
    ],
    deep: { id: 'idea', prompt: 'Where would a lolly melt more slowly?', choices: ['In the shade', 'In the hot sun', 'On a hot plate'], answer: 'In the shade', explanation: 'Shade is cooler than sunshine, so ice melts more slowly there.' },
    prompt: 'Put an ice cube in the sun and one in the shade. Which one melts first? Why?' },
  { id: 'nest', title: 'The busy bird', picture: '🐦', invitation: 'What is the bird making?', discovery: 'You found clues in Noah’s bird story.',
    lines: ['Noah sees a bird carrying a twig.', 'It flies to the same tree again and again.', 'Soon there is a round nest on a branch.', 'Noah stays back and watches very quietly.'],
    rounds: [
      { id: 'place', prompt: 'What was the bird carrying?', choices: ['A twig', 'A ball', 'A sandwich'], answer: 'A twig', explanation: 'The first line says Noah sees a bird carrying a twig.' },
      { id: 'reason', prompt: 'Why did the bird keep flying to the tree?', choices: ['It was building a nest', 'It was lost', 'It was chasing Noah'], answer: 'It was building a nest', explanation: 'It carried twigs to the same tree, and soon there was a nest there.' },
      { id: 'inference', prompt: 'Why does Noah watch quietly from far away?', choices: ['So he does not scare the bird', 'Because he is sleepy', 'He wants to climb the tree'], answer: 'So he does not scare the bird', explanation: 'Birds fly away from noise and people coming close. Staying back and quiet keeps the bird safe.' },
    ],
    deep: { id: 'idea', prompt: 'Why might the bird need a nest?', choices: ['To keep its eggs safe', 'To play football', 'To store its toys'], answer: 'To keep its eggs safe', explanation: 'Many birds build nests as a safe place to lay eggs and look after chicks.' },
    prompt: 'Look for a bird outside. What is it doing? Watch quietly from far away.' },
]

function readingSet(visit) {
  const story = visit === 0 ? PRACTICE_STORIES[0] : PRACTICE_STORIES[1 + ((visit - 1) % (PRACTICE_STORIES.length - 1))]
  const rng = mulberry32(seedFor('reading-practice', visit))
  const base = practiceLevel(visit) === 3 ? [...story.rounds, story.deep] : story.rounds
  // Visit 0 keeps the original ids, which existing saved records refer to.
  const rounds = visit === 0 ? base : base.map(round => ({ ...round, id: `${story.id}-${round.id}`, choices: seededShuffle(round.choices, Math.floor(rng() * 2 ** 32)) }))
  return { story, rounds }
}

// Returns { rounds, level, story? } for an activity on a given visit.
export function practiceSet(id, visit = 0, original = []) {
  const v = Math.max(0, Math.floor(Number(visit) || 0))
  const level = practiceLevel(v)
  if (id === 'reading-practice') return { level, ...readingSet(v) }
  if (v === 0) return { level, rounds: original }
  if (id === 'word-builder') return { level, rounds: wordBuilderRounds(v) }
  if (id === 'number-bonds') return { level, rounds: numberBondRounds(v) }
  return { level, rounds: original }
}
