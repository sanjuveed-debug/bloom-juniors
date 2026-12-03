// Question bank and session builder for the 3-4 (Tiny Stars) choice games.
//
// Why this file exists: each game used to draw four to eight questions from a
// pool of eight to ten, so a child had seen everything by the third play.
// Three things now keep a replay fresh:
//   1. Bigger pools, and consecutive plays take different items from them.
//   2. Replays change in kind, not just order. Level 1 is recognition. From
//      level 2 a child is asked to think about what they know ("Which animal
//      can fly?"), and level 3 adds a third question type where one exists.
//   3. The app offers a different game next (see pickNextTinyGame).
//
// Plain data and pure functions only, so it can be unit tested without React.
import { getToddlerLevel, seededShuffle } from '../utils/seededRandom.js'
import { pickFreshQuestions } from '../utils/learningHistory.js'

// ── Pictures ────────────────────────────────────────────────────────────────
// Three- and four-year-olds cannot read the answer words, so every picture
// answer card shows one of these with its word underneath.
export const TINY_PICTURES = {
  // animals
  Dog: '🐶', Cat: '🐱', Cow: '🐮', Duck: '🦆', Elephant: '🐘', Lion: '🦁', Sheep: '🐑', Pig: '🐷',
  Horse: '🐴', Frog: '🐸', Bee: '🐝', Owl: '🦉', Snake: '🐍', Rooster: '🐓', Mouse: '🐭', Monkey: '🐵',
  Bird: '🐦', Hen: '🐔', Wolf: '🐺', Bear: '🐻', Goat: '🐐', Turkey: '🦃', Fish: '🐟', Zebra: '🦓',
  Giraffe: '🦒', Rabbit: '🐰', Snail: '🐌', Turtle: '🐢', Whale: '🐳', Chick: '🐥', Flamingo: '🦩', Spider: '🕷️',
  // fruit and vegetables
  Apple: '🍎', Banana: '🍌', Orange: '🍊', Grapes: '🍇', Strawberry: '🍓', Watermelon: '🍉', Mango: '🥭',
  Cherries: '🍒', Lemon: '🍋', Pineapple: '🍍', Pear: '🍐', Peach: '🍑', Kiwi: '🥝', Coconut: '🥥',
  Melon: '🍈', Avocado: '🥑', Tomato: '🍅', Carrot: '🥕', Corn: '🌽', Broccoli: '🥦', Cucumber: '🥒',
  Potato: '🥔', Aubergine: '🍆', Pumpkin: '🎃',
  // body
  Eyes: '👀', Ear: '👂', Nose: '👃', Mouth: '👄', Hand: '🖐️', Foot: '🦶', Tooth: '🦷', Leg: '🦵',
  Tongue: '👅', Arm: '💪', Brain: '🧠', Bone: '🦴', Finger: '☝️',
  // things
  Clock: '🕐', Pizza: '🍕', Door: '🚪', Egg: '🥚', Kite: '🪁', Football: '⚽', Book: '📕', Present: '🎁',
  Tent: '⛺', Envelope: '✉️', Balloon: '🎈', Sandwich: '🥪', Cloud: '☁️', Chocolate: '🍫', Snowman: '⛄',
  // letter pictures
  Ball: '⚽', Hat: '🎩', Insect: '🐞', Juice: '🧃', Moon: '🌙', Queen: '👑',
  Rainbow: '🌈', Sun: '☀️', Tree: '🌳', Umbrella: '☂️', Van: '🚐', Water: '💧', Box: '📦', Yoyo: '🪀',
}

export const TINY_COLOURS = {
  Red: '#EF4444', Blue: '#3B82F6', Yellow: '#EAB308', Green: '#22C55E', Pink: '#EC4899',
  Orange: '#F97316', Purple: '#8B5CF6', Brown: '#92400E', Black: '#1F2937', White: '#F9FAFB',
}

export const TINY_SHAPES = ['Circle', 'Square', 'Triangle', 'Star', 'Heart', 'Oval', 'Diamond', 'Rectangle']

export const TINY_GAME_IDS = ['colours', 'shapes', 'numbers', 'animals', 'fruits', 'bodyparts', 'alphabet']

// Pairs a small child could easily mix up are never shown together.
const LOOKALIKES = [
  ['Rooster', 'Hen', 'Turkey', 'Duck', 'Bird', 'Chick', 'Owl'], ['Dog', 'Wolf', 'Bear'], ['Sheep', 'Goat'], ['Cat', 'Lion'],
  ['Horse', 'Zebra', 'Cow'], ['Mouse', 'Rabbit'], ['Frog', 'Turtle'],
  ['Orange', 'Peach', 'Mango', 'Pumpkin'], ['Apple', 'Tomato', 'Cherries', 'Strawberry'], ['Kiwi', 'Avocado', 'Cucumber', 'Melon'],
  ['Lemon', 'Banana', 'Corn', 'Pear'], ['Potato', 'Coconut'],
  ['Leg', 'Foot'], ['Hand', 'Finger', 'Arm'], ['Mouth', 'Tongue', 'Tooth'],
  ['C', 'K', 'Q'], ['M', 'N'], ['B', 'D', 'P'], ['I', 'J', 'L'], ['U', 'V', 'W'],
  ['Circle', 'Oval'], ['Square', 'Rectangle', 'Diamond'],
  ['Red', 'Orange', 'Pink'], ['Brown', 'Black', 'Orange'], ['Blue', 'Purple'], ['White', 'Yellow'],
]
export function lookAlike(a, b) {
  return a !== b && LOOKALIKES.some(group => group.includes(a) && group.includes(b))
}

const lower = word => String(word).toLowerCase()
// 'Grapes' and 'Eyes' are more than one thing, so they take 'are' and 'they'.
const many = word => /s$/.test(String(word))
const listen = (icon, word) => ({ type: 'listen', icon, word })
const orList = options => options.map(option => `the ${lower(option)}`).join(', or ')

// ── Animals ─────────────────────────────────────────────────────────────────
const ANIMAL_SOUNDS = [
  ['Dog', 'Woof!'], ['Cat', 'Meow!'], ['Cow', 'Moo!'], ['Duck', 'Quack!'], ['Elephant', 'Toot!'], ['Lion', 'Roar!'],
  ['Sheep', 'Baa!'], ['Pig', 'Oink!'], ['Horse', 'Neigh!'], ['Frog', 'Ribbit!'], ['Bee', 'Buzz!'], ['Owl', 'Hoot!'],
  ['Snake', 'Hiss!'], ['Rooster', 'Cock-a-doodle-doo!'], ['Mouse', 'Squeak!'], ['Monkey', 'Ooh ooh, ah ah!'],
  ['Bird', 'Tweet!'], ['Hen', 'Cluck!'], ['Wolf', 'Awoo!'], ['Bear', 'Growl!'], ['Goat', 'Maa!'], ['Turkey', 'Gobble!'],
]
// Authored whole, so exactly one of the three is right.
const ANIMAL_THINKING = [
  ['Which animal can fly?', 'flies', 'Bird', ['Dog', 'Fish'], 'Look for the one with wings.', 'Yes! A bird flaps its wings and flies.'],
  ['Which animal lives in water?', 'water', 'Fish', ['Cat', 'Horse'], 'Which one swims all day?', 'Yes! A fish lives in water.'],
  ['Which animal has a long trunk?', 'trunk', 'Elephant', ['Pig', 'Duck'], 'A trunk is a very long nose.', 'Yes! The elephant has a long trunk.'],
  ['Which animal gives us milk?', 'milk', 'Cow', ['Lion', 'Frog'], 'Think about a farm.', 'Yes! Milk comes from a cow.'],
  ['Which animal has stripes?', 'stripes', 'Zebra', ['Elephant', 'Sheep'], 'Stripes are lines, black and white.', 'Yes! The zebra has stripes.'],
  ['Which animal has a very long neck?', 'long neck', 'Giraffe', ['Dog', 'Pig'], 'It can reach leaves high in a tree.', 'Yes! The giraffe has a very long neck.'],
  ['Which animal hops with long ears?', 'hops', 'Rabbit', ['Cow', 'Fish'], 'Look for long ears.', 'Yes! A rabbit hops. Can you hop too?'],
  ['Which animal lives on a farm?', 'farm', 'Pig', ['Lion', 'Monkey'], 'Which one rolls in mud on a farm?', 'Yes! A pig lives on a farm.'],
  ['Which animal is the biggest?', 'biggest', 'Elephant', ['Mouse', 'Cat'], 'Which one is bigger than a car?', 'Yes! The elephant is the biggest.'],
  ['Which animal is the smallest?', 'smallest', 'Mouse', ['Horse', 'Lion'], 'Which one could sit in your hand?', 'Yes! The mouse is the smallest.'],
  ['Which animal makes honey?', 'honey', 'Bee', ['Snake', 'Fish'], 'It buzzes from flower to flower.', 'Yes! Bees make honey.'],
  ['Which animal has no legs?', 'no legs', 'Snake', ['Dog', 'Duck'], 'It slides along the ground.', 'Yes! A snake has no legs.'],
  ['Which animal lays eggs?', 'eggs', 'Hen', ['Cow', 'Dog'], 'Think about where eggs come from.', 'Yes! A hen lays eggs.'],
  ['Which animal swings in the trees?', 'swings', 'Monkey', ['Cow', 'Fish'], 'It has long arms and a long tail.', 'Yes! A monkey swings in the trees.'],
  ['Which animal has a hard shell?', 'shell', 'Turtle', ['Cat', 'Bird'], 'It hides inside its shell.', 'Yes! The turtle has a hard shell.'],
  ['Which animal is awake at night?', 'night', 'Owl', ['Cow', 'Pig'], 'It says hoot in the dark.', 'Yes! An owl is awake at night.'],
]

// ── Fruit and vegetables ────────────────────────────────────────────────────
const FOODS = ['Apple', 'Banana', 'Orange', 'Grapes', 'Strawberry', 'Watermelon', 'Mango', 'Cherries', 'Lemon', 'Pineapple',
  'Pear', 'Peach', 'Kiwi', 'Coconut', 'Melon', 'Avocado', 'Tomato', 'Carrot', 'Corn', 'Broccoli', 'Cucumber', 'Potato', 'Aubergine']
const FOOD_THINKING = [
  ['Which one is long and yellow?', 'long, yellow', 'Banana', ['Apple', 'Grapes'], 'Look at the shapes.', 'Yes! A banana is long and yellow.'],
  ['Which one is small and red?', 'small, red', 'Strawberry', ['Banana', 'Broccoli'], 'Find the red one.', 'Yes! A strawberry is small and red.'],
  ['Which one is orange and crunchy?', 'crunchy', 'Carrot', ['Banana', 'Grapes'], 'Rabbits love to crunch it.', 'Yes! A carrot is orange and crunchy.'],
  ['Which one is big and green outside?', 'big, green', 'Watermelon', ['Lemon', 'Strawberry'], 'It is too big to hold in one hand.', 'Yes! A watermelon is big and green outside.'],
  ['Which one tastes sour?', 'sour', 'Lemon', ['Strawberry', 'Carrot'], 'It makes your face scrunch up.', 'Yes! A lemon tastes sour.'],
  ['Which one grows in a bunch?', 'bunch', 'Grapes', ['Apple', 'Carrot'], 'Lots of little ones together.', 'Yes! Grapes grow in a bunch.'],
  ['Which one has a spiky top?', 'spiky', 'Pineapple', ['Orange', 'Pear'], 'Look for spiky leaves.', 'Yes! A pineapple has a spiky top.'],
  ['Which one is a vegetable?', 'vegetable', 'Broccoli', ['Apple', 'Banana'], 'It looks like a little green tree.', 'Yes! Broccoli is a vegetable.'],
  ['Which one do we peel?', 'peel', 'Banana', ['Strawberry', 'Grapes'], 'We take its yellow coat off.', 'Yes! We peel a banana.'],
  ['Which one looks like a little tree?', 'little tree', 'Broccoli', ['Lemon', 'Cherries'], 'It is green all over.', 'Yes! Broccoli looks like a little tree.'],
  ['Which one has a hard brown shell?', 'hard shell', 'Coconut', ['Peach', 'Grapes'], 'It is brown and hairy.', 'Yes! A coconut has a hard brown shell.'],
  ['Which one grows under the ground?', 'under ground', 'Carrot', ['Apple', 'Banana'], 'We pull it up by its green leaves.', 'Yes! A carrot grows under the ground.'],
]

// ── Body ────────────────────────────────────────────────────────────────────
const BODY_PARTS = ['Eyes', 'Ear', 'Nose', 'Mouth', 'Hand', 'Foot', 'Tooth', 'Leg', 'Tongue', 'Arm', 'Brain', 'Bone', 'Finger']
const BODY_THINKING = [
  ['What do we see with?', 'see', 'Eyes', ['Ear', 'Foot'], 'Close them and it goes dark.', 'Yes! We see with our eyes. Can you blink yours?'],
  ['What do we hear with?', 'hear', 'Ear', ['Nose', 'Hand'], 'Cover them and it goes quiet.', 'Yes! We hear with our ears. Can you touch yours?'],
  ['What do we smell with?', 'smell', 'Nose', ['Eyes', 'Leg'], 'It is in the middle of your face.', 'Yes! We smell with our nose. Take a big sniff!'],
  ['What do we taste with?', 'taste', 'Tongue', ['Ear', 'Foot'], 'It is inside your mouth.', 'Yes! We taste with our tongue.'],
  ['What do we walk on?', 'walk', 'Foot', ['Ear', 'Nose'], 'They go in your shoes.', 'Yes! We walk on our feet. Can you stamp yours?'],
  ['What do we clap with?', 'clap', 'Hand', ['Foot', 'Nose'], 'Put two together and make a sound.', 'Yes! We clap with our hands. Clap, clap!'],
  ['What do we bite with?', 'bite', 'Tooth', ['Eyes', 'Hand'], 'We brush them every day.', 'Yes! We bite with our teeth.'],
  ['What do we think with?', 'think', 'Brain', ['Foot', 'Hand'], 'It is inside your head.', 'Yes! We think with our brain.'],
  ['What do we kick a ball with?', 'kick', 'Foot', ['Ear', 'Eyes'], 'It is at the end of your leg.', 'Yes! We kick with our foot.'],
  ['What do we wave with?', 'wave', 'Hand', ['Nose', 'Leg'], 'Hello! Goodbye!', 'Yes! We wave with our hand. Give a wave!'],
  ['What do we blink?', 'blink', 'Eyes', ['Ear', 'Leg'], 'Open, shut, open, shut.', 'Yes! We blink our eyes.'],
  ['What do we point with?', 'point', 'Finger', ['Foot', 'Ear'], 'Look, over there!', 'Yes! We point with a finger.'],
]

// ── Colours ─────────────────────────────────────────────────────────────────
const COLOUR_MATCHES = [
  ['Red', ['🍎', '🍓', '🚒']], ['Blue', ['🫐', '🐳', '💧']], ['Yellow', ['🌻', '🍌', '🐥']], ['Green', ['🐸', '🥦', '🍀']],
  ['Pink', ['🌸', '🐷', '🦩']], ['Orange', ['🥕', '🍊', '🎃']], ['Purple', ['🍆', '🍇', '🔮']], ['Brown', ['🐻', '🍫', '🌰']],
  ['Black', ['🕷️', '🎩', '🐜']], ['White', ['☁️', '⛄', '🥛']],
]
// "What colour is the banana?" The big circle is gone: the child reads the colour off the thing.
const COLOUR_OF_THING = [
  ['Banana', 'Yellow', ['Blue', 'Red']], ['Strawberry', 'Red', ['Green', 'Blue']], ['Frog', 'Green', ['Red', 'Purple']],
  ['Carrot', 'Orange', ['Blue', 'Green']], ['Grapes', 'Purple', ['Yellow', 'Orange']], ['Bear', 'Brown', ['Blue', 'Pink']],
  ['Flamingo', 'Pink', ['Green', 'Blue']], ['Cloud', 'White', ['Red', 'Green']], ['Whale', 'Blue', ['Red', 'Yellow']],
  ['Spider', 'Black', ['Yellow', 'Pink']], ['Chick', 'Yellow', ['Purple', 'Green']], ['Broccoli', 'Green', ['Orange', 'Blue']],
  ['Tomato', 'Red', ['Blue', 'Yellow']], ['Pumpkin', 'Orange', ['Purple', 'Green']], ['Pig', 'Pink', ['Green', 'Black']],
  ['Chocolate', 'Brown', ['Blue', 'Green']], ['Snowman', 'White', ['Purple', 'Orange']], ['Aubergine', 'Purple', ['Yellow', 'Red']],
]
// "Which one is red?" Hear the colour, find the thing.
const THING_OF_COLOUR = [
  ['Red', 'Strawberry', ['Frog', 'Whale']], ['Blue', 'Whale', ['Banana', 'Pig']], ['Yellow', 'Chick', ['Grapes', 'Frog']],
  ['Green', 'Frog', ['Carrot', 'Flamingo']], ['Pink', 'Flamingo', ['Banana', 'Whale']], ['Orange', 'Carrot', ['Spider', 'Frog']],
  ['Purple', 'Aubergine', ['Chick', 'Tomato']], ['Brown', 'Bear', ['Whale', 'Strawberry']], ['Black', 'Spider', ['Snowman', 'Carrot']],
  ['White', 'Snowman', ['Broccoli', 'Tomato']],
]

// ── Shapes ──────────────────────────────────────────────────────────────────
const SHAPE_FILLS = ['#7c3aed', '#0ea5e9', '#16a34a', '#ea580c', '#db2777']
const SHAPE_OF_THING = [
  ['Clock', 'Circle', ['Square', 'Triangle']], ['Pizza', 'Triangle', ['Circle', 'Square']], ['Door', 'Rectangle', ['Circle', 'Star']],
  ['Egg', 'Oval', ['Square', 'Star']], ['Kite', 'Diamond', ['Circle', 'Heart']], ['Football', 'Circle', ['Triangle', 'Star']],
  ['Book', 'Rectangle', ['Circle', 'Heart']], ['Present', 'Square', ['Circle', 'Triangle']], ['Tent', 'Triangle', ['Circle', 'Heart']],
  ['Envelope', 'Rectangle', ['Triangle', 'Star']], ['Balloon', 'Oval', ['Square', 'Triangle']], ['Sandwich', 'Triangle', ['Circle', 'Star']],
]
const SHAPE_THINKING = [
  ['Which shape has three sides?', '3 sides', 'Triangle', ['Circle', 'Square'], 'Count the sides: one, two, three.', 'Yes! A triangle has three sides.'],
  ['Which shape has no corners?', 'no corners', 'Circle', ['Square', 'Star'], 'Find the one that is round all the way.', 'Yes! A circle has no corners.'],
  ['Which shape has four corners?', '4 corners', 'Square', ['Circle', 'Triangle'], 'Count the pointy corners.', 'Yes! A square has four corners.'],
  ['Which shape has five points?', '5 points', 'Star', ['Circle', 'Square'], 'It twinkles in the night sky.', 'Yes! A star has five points.'],
  ['Which shape rolls?', 'rolls', 'Circle', ['Square', 'Triangle'], 'Think about a wheel.', 'Yes! A circle can roll like a wheel.'],
]

// ── Numbers ─────────────────────────────────────────────────────────────────
const COUNTABLES = ['🍎', '🐧', '🌟', '🎈', '🦋', '🐞', '🌼', '🐠', '🚗', '🧸', '🍪', '🐥', '🌈', '⚽', '🍓']
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven']
// Counting range grows with the child: to 5, then to 8, then to 10.
const COUNT_LIMIT = { 1: 5, 2: 8, 3: 10 }
function numberChoices(answer, limit, seed) {
  const pool = []
  for (let n = Math.max(1, answer - 2); n <= Math.min(limit + 1, 10, answer + 2); n++) if (n !== answer) pool.push(n)
  return [answer, ...seededShuffle(pool, seed).slice(0, 2)].sort((a, b) => a - b)
}

// ── Letters ─────────────────────────────────────────────────────────────────
export const TINY_LETTERS = [
  ['A', 'a', 'apple', 'Apple'], ['B', 'b', 'ball', 'Ball'], ['C', 'c', 'cat', 'Cat'], ['D', 'd', 'dog', 'Dog'],
  ['E', 'e', 'egg', 'Egg'], ['F', 'f', 'fish', 'Fish'], ['G', 'g', 'goat', 'Goat'], ['H', 'h', 'hat', 'Hat'],
  ['I', 'i', 'insect', 'Insect'], ['J', 'j', 'juice', 'Juice'], ['K', 'k', 'kite', 'Kite'], ['L', 'l', 'lion', 'Lion'],
  ['M', 'm', 'moon', 'Moon'], ['N', 'n', 'nose', 'Nose'], ['O', 'o', 'orange', 'Orange'], ['P', 'p', 'pig', 'Pig'],
  ['Q', 'qu', 'queen', 'Queen'], ['R', 'r', 'rainbow', 'Rainbow'], ['S', 's', 'sun', 'Sun'], ['T', 't', 'tree', 'Tree'],
  ['U', 'u', 'umbrella', 'Umbrella'], ['V', 'v', 'van', 'Van'], ['W', 'w', 'water', 'Water'], ['X', 'x', 'box', 'Box'],
  ['Y', 'y', 'yoyo', 'Yoyo'], ['Z', 'z', 'zebra', 'Zebra'],
].map(([letter, sound, word, picture]) => ({ letter, sound, word, picture }))

// ── Building blocks ─────────────────────────────────────────────────────────
// Two other answers from `candidates` that neither look like the answer nor like each other.
function pickOthers(answer, candidates, seed) {
  const chosen = []
  for (const candidate of seededShuffle(candidates.filter(item => item !== answer), seed)) {
    if (lookAlike(candidate, answer) || chosen.some(item => lookAlike(item, candidate))) continue
    chosen.push(candidate)
    if (chosen.length === 2) break
  }
  return chosen
}

const thinking = (optionStyle, icon) => ([prompt, keyword, answer, others, hint, correctSpeech]) => ({
  kind: 'think', id: `think:${prompt}`, answer, others, optionStyle,
  prompt, speech: `${prompt} Is it ${orList([answer, ...others])}?`, hint, correctSpeech, visual: listen(icon, keyword),
})

function pools(moduleId, level, seed) {
  switch (moduleId) {
    case 'animals': return {
      know: ANIMAL_SOUNDS.map(([animal, sound]) => ({
        kind: 'know', id: `sound:${animal}`, answer: animal, optionStyle: 'picture', from: ANIMAL_SOUNDS.map(([name]) => name),
        prompt: `Who says “${sound}”?`,
        speechOf: options => `Listen. ${sound} Which animal says that? Is it ${orList(options)}?`,
        hint: `Listen to the sound again. ${sound} Think about an animal you have heard make it.`,
        correctSpeech: `It is the ${lower(animal)}! ${sound}`, visual: listen('🔊', `“${sound}”`),
      })),
      think: ANIMAL_THINKING.map(thinking('picture', '🤔')),
    }
    case 'fruits': return {
      know: FOODS.map(food => ({
        kind: 'know', id: `food:${food}`, answer: food, optionStyle: 'picture', from: FOODS,
        prompt: `Can you find the ${lower(food)}?`,
        speechOf: () => `Bumi is packing the picnic basket. Can you find the ${lower(food)}?`,
        hint: `Listen again. ${food}. Look at each picture and say its name.`,
        correctSpeech: `Yes, you found the ${lower(food)}! Into the picnic basket.`, visual: listen('🧺', food),
      })),
      think: FOOD_THINKING.map(thinking('picture', '🤔')),
    }
    case 'bodyparts': return {
      know: BODY_PARTS.map(part => ({
        kind: 'know', id: `body:${part}`, answer: part, optionStyle: 'picture', from: BODY_PARTS,
        prompt: `Can you find the ${lower(part)}?`,
        speechOf: () => `Can you find the ${lower(part)}? Tap the ${lower(part)}.`,
        hint: `Listen again. ${part}. Can you point to yours?`,
        correctSpeech: `You found the ${lower(part)}! Now point to yours.`, visual: listen('🧒', part),
      })),
      think: BODY_THINKING.map(thinking('picture', '🤔')),
    }
    case 'colours': return {
      know: COLOUR_MATCHES.flatMap(([colour, things]) => things.map((thing, index) => ({
        kind: 'know', id: `match:${colour}:${index}`, answer: colour, optionStyle: 'swatch', from: Object.keys(TINY_COLOURS),
        prompt: 'Which colour matches?',
        speechOf: () => 'Look at the big colour. Which little colour is the same?',
        hint: 'Look at the big colour circle, then find the little circle that looks exactly the same.',
        correctSpeech: `You matched ${lower(colour)}! The rainbow garden is glowing.`,
        visual: { type: 'colour', hex: TINY_COLOURS[colour], picture: thing },
      }))),
      think: COLOUR_OF_THING.map(([thing, colour, others]) => ({
        kind: 'think', id: `colour-of:${thing}`, answer: colour, others, optionStyle: 'swatch',
        prompt: `What colour ${many(thing) ? 'are' : 'is'} the ${lower(thing)}?`,
        speech: `Look at the ${lower(thing)}. What colour ${many(thing) ? 'are they' : 'is it'}?`,
        hint: `Look closely at the ${lower(thing)}. Then find that colour below.`,
        correctSpeech: `Yes! The ${lower(thing)} ${many(thing) ? 'are' : 'is'} ${lower(colour)}. Can you see something ${lower(colour)} near you?`,
        visual: { type: 'picture', picture: TINY_PICTURES[thing] },
      })),
      stretch: THING_OF_COLOUR.map(([colour, thing, others]) => ({
        kind: 'stretch', id: `thing-of:${colour}`, answer: thing, others, optionStyle: 'picture',
        prompt: `Which one is ${lower(colour)}?`,
        speech: `Which one is ${lower(colour)}? Is it ${orList([thing, ...others])}?`,
        hint: `Say the colour of each picture. Which one is ${lower(colour)}?`,
        correctSpeech: `Yes! The ${lower(thing)} is ${lower(colour)}.`, visual: listen('🎨', colour),
      })),
    }
    case 'shapes': return {
      know: TINY_SHAPES.flatMap(shape => SHAPE_FILLS.slice(0, 3).map((fill, index) => ({
        kind: 'know', id: `twin:${shape}:${index}`, answer: shape, optionStyle: 'shape', from: TINY_SHAPES,
        prompt: 'Which shape is its twin?',
        speechOf: options => `Find the shape twin. Is it ${orList(options)}?`,
        hint: 'Trace around the big shape with your finger. Look for the choice with the same edges.',
        correctSpeech: `You found the ${lower(shape)} twin! The shape pond sparkles.`,
        // From level 2 the big shape is turned, so the child matches the shape and not its position.
        visual: { type: 'shape', shape, fill, turn: level > 1 && !['Circle', 'Star', 'Heart'].includes(shape) ? [0, 20, -25][index] : 0 },
      }))),
      think: SHAPE_OF_THING.map(([thing, shape, others]) => ({
        kind: 'think', id: `shape-of:${thing}`, answer: shape, others, optionStyle: 'shape',
        prompt: `What shape is the ${lower(thing)}?`,
        speech: `Look at the ${lower(thing)}. What shape is it? Is it ${orList([shape, ...others])}?`,
        hint: `Trace around the ${lower(thing)} with your finger. Which shape did you draw?`,
        correctSpeech: `Yes! The ${lower(thing)} is a ${lower(shape)}. Can you find a ${lower(shape)} at home?`,
        visual: { type: 'picture', picture: TINY_PICTURES[thing] },
      })),
      stretch: SHAPE_THINKING.map(thinking('shape', '🤔')).map(question => ({ ...question, kind: 'stretch' })),
    }
    case 'numbers': {
      const limit = COUNT_LIMIT[level]
      const counts = Array.from({ length: limit }, (_, index) => index + 1)
      return {
        know: counts.flatMap(count => [0, 1, 2].map(variant => {
          const emoji = COUNTABLES[(count * 3 + variant) % COUNTABLES.length]
          return {
            kind: 'know', id: `count:${count}:${variant}`, answer: count, optionStyle: 'number',
            options: numberChoices(count, limit, seed + count * 7 + variant),
            prompt: `How many ${emoji} can you count?`,
            speech: 'Count the pictures. Touch each one as you count. How many are there?',
            hint: 'Point to every picture once and say the numbers slowly.',
            correctSpeech: `You counted ${NUMBER_WORDS[count]}! The number waterfall is moving.`,
            visual: { type: 'count', emoji, count },
          }
        })),
        think: counts.map(count => ({
          kind: 'think', id: `numeral:${count}`, answer: count, optionStyle: 'number',
          options: numberChoices(count, limit, seed + count * 11),
          prompt: `Can you find the number ${NUMBER_WORDS[count]}?`,
          speech: `Can you find the number ${NUMBER_WORDS[count]}?`,
          hint: `Listen again: ${NUMBER_WORDS[count]}. Hold up ${NUMBER_WORDS[count]} fingers, then look for that number.`,
          correctSpeech: `Yes! That is the number ${NUMBER_WORDS[count]}.`, visual: listen('🔢', NUMBER_WORDS[count]),
        })),
        stretch: counts.filter(count => count < limit).map(count => {
          const emoji = COUNTABLES[(count * 5) % COUNTABLES.length]
          return {
            kind: 'stretch', id: `one-more:${count}`, answer: count + 1, optionStyle: 'number',
            options: numberChoices(count + 1, limit, seed + count * 13),
            prompt: 'One more comes. How many now?',
            speech: `Here are ${NUMBER_WORDS[count]}. One more comes along. How many are there now?`,
            hint: 'Count them all, and count the new one last.',
            correctSpeech: `Yes! ${NUMBER_WORDS[count]} and one more makes ${NUMBER_WORDS[count + 1]}.`,
            visual: { type: 'count', emoji, count, extra: 1 },
          }
        }),
      }
    }
    case 'alphabet': {
      const letters = TINY_LETTERS.map(item => item.letter)
      return {
        know: TINY_LETTERS.map(item => ({
          kind: 'know', id: `letter:${item.letter}`, answer: item.letter, optionStyle: 'letter', from: letters,
          prompt: 'Which letter matches?',
          speechOf: () => `This letter says ${item.sound}, as in ${item.word}. Can you find the same letter?`,
          hint: `Say ${item.sound}. Look at the tall and curved lines in the big letter.`,
          correctSpeech: `${item.letter} says ${item.sound}, as in ${item.word}. The letter tree grew a new leaf!`,
          visual: { type: 'letter', letter: item.letter, picture: TINY_PICTURES[item.picture], caption: `${item.sound} as in ${item.word}` },
        })),
        // The letter is hidden: the child hears the first sound and finds its letter.
        think: TINY_LETTERS.filter(item => item.letter !== 'X').map(item => ({
          kind: 'think', id: `sound-of:${item.letter}`, answer: item.letter, optionStyle: 'letter', from: letters,
          prompt: `Which letter does ${item.word} start with?`,
          speechOf: () => `${item.sound}, ${item.sound}, ${item.word}. Which letter does ${item.word} start with?`,
          hint: `Say ${item.word} slowly. Listen to the very first sound: ${item.sound}.`,
          correctSpeech: `Yes! ${item.word} starts with ${item.letter}. ${item.sound}, ${item.sound}, ${item.word}.`,
          visual: { type: 'picture', picture: TINY_PICTURES[item.picture], caption: item.word },
        })),
        // The other way round: see the letter, find the picture that starts with it.
        stretch: TINY_LETTERS.filter(item => item.letter !== 'X').map(item => ({
          kind: 'stretch', id: `starts-with:${item.letter}`, answer: item.picture, optionStyle: 'picture',
          from: TINY_LETTERS.filter(other => other.letter !== 'X' && !lookAlike(other.letter, item.letter)).map(other => other.picture),
          prompt: `Which one starts with ${item.sound}?`,
          speechOf: options => `This letter says ${item.sound}. Which one starts with ${item.sound}? Is it ${orList(options)}?`,
          hint: `Say each picture's name. Which one starts with ${item.sound}?`,
          correctSpeech: `Yes! ${item.word} starts with ${item.sound}.`,
          visual: { type: 'letter', letter: item.letter },
        })),
      }
    }
    default: return { know: [], think: [] }
  }
}

// How many of each kind a session has. Level 1 is all recognition.
const MIX = {
  1: { know: 4, think: 0, stretch: 0 },
  2: { know: 3, think: 3, stretch: 0 },
  3: { know: 3, think: 3, stretch: 2 },
}

// Takes `count` items, starting further into the day's shuffled pool on every
// play, so two plays in a row do not show the same things.
function takeRotating(pool, count, seed, played, salt, history, moduleId) {
  if (!pool?.length || count <= 0) return []
  // Group by answer first: one question per answer in a session (never "find
  // the apple" twice), and an answer that has several versions (three red
  // things, three ways to show four) shows a different one each play.
  const byAnswer = new Map()
  for (const item of seededShuffle(pool, (seed + salt) >>> 0)) {
    const key = String(item.answer)
    if (!byAnswer.has(key)) byAnswer.set(key, [])
    byAnswer.get(key).push(item)
  }
  const groups = [...byAnswer.values()]
  const start = (played * count) % groups.length
  if(Object.keys(history).length) {
    const candidates=groups.map(versions=>pickFreshQuestions(versions,{history,moduleId,size:1,keyOf:item=>item.id,seed:seed+salt})[0])
    return pickFreshQuestions(candidates,{history,moduleId,size:count,keyOf:item=>item.id,seed:seed+salt})
  }
  return Array.from({ length: Math.min(count, groups.length) }, (_, step) => {
    const versions = groups[(start + step) % groups.length]
    return versions[played % versions.length]
  })
}

export function buildTinySession(moduleId, played = 0, seed = 0, history = {}) {
  const level = getToddlerLevel(played)
  const source = pools(moduleId, level, seed >>> 0)
  const mix = { ...MIX[level] }
  // A game without a third question type gives those places to thinking questions.
  if (!source.stretch?.length) { mix.think += mix.stretch; mix.stretch = 0 }
  const picked = [
    ...takeRotating(source.know, mix.know, seed, played, 11, history, `tiny-${moduleId}`),
    ...takeRotating(source.think, mix.think, seed, played, 23, history, `tiny-${moduleId}`),
    ...takeRotating(source.stretch, mix.stretch, seed, played, 37, history, `tiny-${moduleId}`),
  ]
  const order = seededShuffle(picked, (seed + played * 131 + 5) >>> 0)
  return order.map((question, index) => {
    const optionSeed = (seed + played * 131 + (index + 1) * 991) >>> 0
    const others = question.options
      ? question.options.filter(option => option !== question.answer)
      : question.others || pickOthers(question.answer, question.from, optionSeed)
    const options = question.optionStyle === 'number'
      ? [question.answer, ...others].sort((a, b) => a - b)
      : seededShuffle([question.answer, ...others], optionSeed + 17)
    return {
      id: question.id, kind: question.kind, level, answer: question.answer, options,
      optionStyle: question.optionStyle, prompt: question.prompt,
      speech: question.speechOf ? question.speechOf(options) : question.speech,
      hint: question.hint, correctSpeech: question.correctSpeech, visual: question.visual,
    }
  })
}

// After a game, offer a different one: first a game not yet played today, and
// among those the one played least. Ties follow the usual order after the
// game just finished, so the choice is stable.
export function pickNextTinyGame(progress = {}, currentId, today) {
  const start = TINY_GAME_IDS.indexOf(currentId)
  const others = TINY_GAME_IDS.map((_, step) => TINY_GAME_IDS[(start + 1 + step) % TINY_GAME_IDS.length]).filter(id => id !== currentId)
  const playedToday = id => Boolean(today) && progress[id]?.lastPlayedDate === today
  const plays = id => Number(progress[id]?.played) || 0
  const fresh = others.filter(id => !playedToday(id))
  const pool = fresh.length ? fresh : others
  return pool.reduce((best, id) => (plays(id) < plays(best) ? id : best), pool[0])
}
