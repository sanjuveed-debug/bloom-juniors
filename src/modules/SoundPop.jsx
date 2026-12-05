import { selectSoundDistractors } from '../utils/soundDistractors.js'
import { useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import confetti from '../lib/celebrate.js'
import { useSpeech } from '../hooks/useSpeech'
import { dailySeedFor, seededShuffle, mulberry32 } from '../utils/seededRandom'
import { THEMES } from '../themes'
import SkillHint, { getHint } from '../components/SkillHint'
import { buildSoundPopCompletion } from '../utils/moduleScoring'
import { speakThenAdvance } from '../utils/speechAdvance'
import { useLearningCompanion } from '../components/LearningCompanionContext'
import InteractiveYaagvi, { useYaagviReactions } from '../components/InteractiveYaagvi'
import AdventureCompleteBanner from '../components/AdventureCompleteBanner'
import { questionSignature, getSkillJourney } from '../utils/adaptiveLearning'
import { pickFreshQuestions } from '../utils/learningHistory.js'
import { useQuestionHistory } from '../hooks/useQuestionHistory.js'
import QuestionFreshness from '../components/QuestionFreshness.jsx'
import BlendPicture from '../components/BlendPicture.jsx'
import { useVisibilityTimers } from '../hooks/useVisibilityTimers'

// ── RWI-aligned phonics sound bank ────────────────────────────────────────────
// Set 0 Letter Sounds   : m  a  s  d  t  i  n  p  g  o  c  k  u  b  f  e  l  h  r  j  v  y  w  z  x
// Set 1 Special Friends : sh  th  ch  qu  ng  nk
// Set 2 Vowel Sounds    : ay  ee  igh ow  oo  ar  or  air ir  ou  oy
// Set 3 Vowel Sounds    : ea  oi  ai  oa  aw  ur  er
//
// `similar` lists graphemes that make the SAME phoneme — never used as distractors
// for each other so kids aren't penalised for near-correct answers.
const SOUND_BANK = {

  // ── Set 0 · RWI Single-Letter Sounds (taught in Reception first) ───────
  m: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🐭',
    description: 'as in MAT',
    similar: [],
    words: ['mat', 'map', 'mop', 'mud', 'men', 'man', 'met', 'mob', 'mug', 'mix', 'mad', 'meg', 'miss', 'much', 'mend'],
  },
  a: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🐜',
    description: 'as in CAT (short a)',
    similar: [],
    words: ['cat', 'bat', 'hat', 'mat', 'sat', 'man', 'pan', 'ran', 'can', 'bag', 'lap', 'cap', 'fan', 'tap', 'rat', 'van', 'jam', 'ham', 'dab', 'wax'],
  },
  s: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🐍',
    description: 'as in SUN',
    similar: [],
    words: ['sun', 'sat', 'sip', 'sob', 'set', 'six', 'sum', 'sad', 'sit', 'sap', 'sub', 'sod', 'sag', 'sot', 'sup'],
  },
  d: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🐕',
    description: 'as in DOG',
    similar: [],
    words: ['dog', 'dig', 'dip', 'dot', 'dug', 'den', 'dim', 'dam', 'did', 'dad', 'dab', 'dug', 'dun', 'dob', 'dip'],
  },
  t: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🌳',
    description: 'as in TAP',
    similar: [],
    words: ['tap', 'tip', 'tin', 'top', 'tug', 'ten', 'tan', 'tab', 'tub', 'tot', 'tad', 'tog', 'tun', 'Ted', 'tom'],
  },
  i: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🦔',
    description: 'as in SIT (short i)',
    similar: [],
    words: ['sit', 'bit', 'hit', 'lip', 'tip', 'win', 'pin', 'dim', 'fin', 'big', 'pig', 'wig', 'did', 'kit', 'bin', 'fig', 'fit', 'gig', 'hid', 'kin'],
  },
  n: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🌙',
    description: 'as in NET',
    similar: [],
    words: ['net', 'nap', 'nod', 'nut', 'nip', 'nag', 'nun', 'nab', 'nit', 'nob', 'nub', 'nag', 'nan', 'nil', 'nip'],
  },
  p: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🐷',
    description: 'as in PIG',
    similar: [],
    words: ['pig', 'pan', 'pin', 'pit', 'pop', 'pug', 'pet', 'peg', 'pad', 'pun', 'pod', 'pot', 'pub', 'pap', 'pep'],
  },
  g: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🐊',
    description: 'as in GOT',
    similar: [],
    words: ['got', 'gap', 'gum', 'gas', 'gut', 'get', 'gob', 'gig', 'gem', 'gag', 'god', 'gal', 'gab', 'gig', 'gun'],
  },
  o: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🍊',
    description: 'as in DOG (short o)',
    similar: [],
    words: ['dog', 'hop', 'log', 'mop', 'pot', 'top', 'cot', 'dot', 'got', 'fog', 'sob', 'nod', 'rod', 'bob', 'cod', 'mob', 'rob', 'cob', 'hob', 'pod'],
  },
  c: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🐱',
    description: 'as in CAT',
    similar: ['k'],
    words: ['cat', 'cup', 'cod', 'cab', 'cob', 'cut', 'cap', 'cot', 'can', 'cog', 'cop', 'cud', 'cub', 'cam', 'cur'],
  },
  k: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🪁',
    description: 'as in KIT',
    similar: ['c'],
    words: ['kit', 'kid', 'kin', 'kept', 'ken', 'keg', 'kob', 'kip', 'kudos', 'kelp', 'kit', 'king', 'kiss', 'knit', 'keen'],
  },
  u: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '☔',
    description: 'as in CUP (short u)',
    similar: [],
    words: ['cup', 'bun', 'mud', 'hug', 'run', 'fun', 'sun', 'cut', 'but', 'gut', 'pug', 'dug', 'jug', 'rug', 'tug', 'bus', 'bug', 'mug', 'sub', 'rub'],
  },
  b: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🐻',
    description: 'as in BAG',
    similar: [],
    words: ['bag', 'bat', 'bed', 'big', 'bit', 'bob', 'bog', 'bud', 'bug', 'bun', 'bus', 'but', 'beg', 'bid', 'bin', 'bib', 'bot', 'bop', 'bad', 'ban'],
  },
  f: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🦊',
    description: 'as in FAN',
    similar: [],
    words: ['fan', 'fat', 'fit', 'fog', 'fun', 'fed', 'fig', 'fin', 'fad', 'fib', 'fop', 'fur', 'fox', 'fug', 'fab'],
  },
  e: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🥚',
    description: 'as in BED (short e)',
    similar: [],
    words: ['bed', 'hen', 'leg', 'net', 'pet', 'red', 'set', 'ten', 'web', 'wet', 'beg', 'den', 'fed', 'get', 'jet', 'let', 'men', 'peg', 'pen', 'yes'],
  },
  l: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🦁',
    description: 'as in LEG',
    similar: [],
    words: ['leg', 'lid', 'lip', 'log', 'lot', 'lap', 'led', 'let', 'lob', 'lug', 'lab', 'lad', 'lag', 'lam', 'lit'],
  },
  h: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🏠',
    description: 'as in HAT',
    similar: [],
    words: ['hat', 'hen', 'him', 'hip', 'hit', 'hob', 'hog', 'hop', 'hot', 'hub', 'hug', 'hum', 'hut', 'had', 'has', 'hem', 'hid', 'hob', 'hod', 'hep'],
  },
  r: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🐀',
    description: 'as in RAT',
    similar: [],
    words: ['rat', 'red', 'rib', 'rid', 'rim', 'rip', 'rob', 'rod', 'rot', 'rub', 'rug', 'run', 'rut', 'rap', 'ram', 'rag', 'ref', 'rep', 'rig', 'rim'],
  },
  j: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🃏',
    description: 'as in JAB',
    similar: [],
    words: ['jab', 'jam', 'jar', 'jet', 'jig', 'job', 'jog', 'jot', 'jug', 'jut', 'jab', 'jad', 'jap', 'jib', 'jun'],
  },
  v: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🎻',
    description: 'as in VAN',
    similar: [],
    words: ['van', 'vet', 'vat', 'vim', 'vex', 'vug', 'vob', 'vow', 'via', 'vac', 'vast', 'vend', 'vest', 'vent', 'vat'],
  },
  y: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🪀',
    description: 'as in YES',
    similar: [],
    words: ['yes', 'yet', 'yam', 'yap', 'yob', 'yep', 'yum', 'yak', 'yip', 'yod', 'yuck', 'yell', 'yard', 'yawn', 'year'],
  },
  w: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🌊',
    description: 'as in WIG',
    similar: [],
    words: ['wig', 'wag', 'web', 'wed', 'wet', 'win', 'wit', 'wok', 'wad', 'wax', 'wab', 'wop', 'wot', 'wan', 'was'],
  },
  z: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '⚡',
    description: 'as in ZIP',
    similar: [],
    words: ['zip', 'zap', 'zit', 'zig', 'zag', 'zed', 'zen', 'zob', 'zap', 'zoo', 'zest', 'zero', 'zinc', 'zone', 'zoom'],
  },
  x: {
    set: 0, setLabel: 'Letter Sound',
    emoji: '🦊',
    description: 'as in FOX (x says ks)',
    similar: [],
    words: ['fox', 'box', 'mix', 'fix', 'six', 'wax', 'tax', 'hex', 'pox', 'axe', 'ox', 'vex', 'lux', 'sex', 'max'],
  },

  // ── Set 1 Special Friends ──────────────────────────────────────────────
  sh: {
    set: 1, setLabel: 'Special Friend',
    emoji: '🐑',
    description: 'as in SHIP',
    similar: [],
    words: [
      'ship', 'shop', 'shed', 'shin', 'shelf', 'shell', 'shark', 'sheep',
      'sheet', 'shine', 'shoe', 'shoot', 'shore', 'shut',
      'fish', 'dish', 'wish', 'cash', 'rush', 'bush', 'push',
      'flash', 'fresh', 'crush', 'brush', 'dash', 'smash',
    ],
  },

  th: {
    set: 1, setLabel: 'Special Friend',
    emoji: '👍',
    description: 'as in THINK',
    similar: [],
    words: [
      'thin', 'thick', 'thumb', 'bath', 'moth',
      'path', 'cloth', 'tooth', 'thing', 'thorn',
      'thud', 'thump', 'tenth', 'width', 'thrust',
    ],
  },

  ch: {
    set: 1, setLabel: 'Special Friend',
    emoji: '🎵',
    description: 'as in CHIP',
    similar: [],
    words: [
      'chip', 'chat', 'chop', 'chin', 'chest', 'cheek', 'chain', 'chair',
      'cheese', 'chalk', 'chase', 'check', 'chew', 'child',
      'catch', 'match', 'watch', 'bench', 'bunch', 'rich', 'lunch', 'punch',
    ],
  },

  qu: {
    set: 1, setLabel: 'Special Friend',
    emoji: '👸',
    description: 'as in QUEEN',
    similar: [],
    words: [
      'queen', 'quick', 'quit', 'quiz', 'quack', 'quest',
      'quite', 'quiet', 'quill', 'quilt', 'quarter',
      'squeak', 'squash', 'squeeze',
    ],
  },

  ng: {
    set: 1, setLabel: 'Special Friend',
    emoji: '👑',
    description: 'as in RING',
    similar: ['nk'],
    words: [
      'ring', 'sing', 'king', 'wing', 'song', 'long', 'bang', 'hang',
      'rang', 'lung', 'hung', 'sang', 'rung', 'gong',
      'bring', 'sting', 'swing', 'cling', 'fling',
      'strong', 'string', 'spring', 'young', 'wrong',
    ],
  },

  nk: {
    set: 1, setLabel: 'Special Friend',
    emoji: '🦨',
    description: 'as in SINK',
    similar: ['ng'],
    words: [
      'sink', 'pink', 'link', 'rink', 'wink', 'drink', 'blink',
      'trunk', 'dunk', 'junk', 'bunk', 'sunk', 'skunk',
      'rank', 'bank', 'tank', 'sank', 'plank', 'blank',
    ],
  },

  // ── Set 2 Vowel Sounds ─────────────────────────────────────────────────
  ay: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '🌞',
    description: 'as in PLAY',
    similar: ['ai'],
    words: [
      'play', 'day', 'say', 'way', 'pay', 'may', 'lay', 'ray', 'bay',
      'clay', 'pray', 'stay', 'stray', 'spray', 'tray', 'sway',
      'away', 'today', 'okay', 'hurray',
    ],
  },

  ee: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '🌳',
    description: 'as in TREE',
    similar: ['ea'],
    words: [
      'tree', 'bee', 'see', 'free', 'feet', 'seed', 'meet', 'need',
      'keep', 'deep', 'sleep', 'speed', 'peel', 'feel', 'heel',
      'week', 'peek', 'deer', 'sweet', 'seen', 'green',
      'steep', 'tweet',
    ],
  },

  igh: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '💡',
    description: 'as in LIGHT',
    similar: [],
    words: [
      'light', 'night', 'right', 'fight', 'bright', 'might', 'tight',
      'sight', 'flight', 'slight', 'knight', 'high', 'sigh',
      'midnight', 'daylight', 'delight',
    ],
  },

  ow: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '☁️',
    description: 'as in SNOW',
    similar: ['oa'],
    words: [
      'snow', 'blow', 'flow', 'glow', 'grow', 'show', 'slow', 'throw',
      'low', 'row', 'know', 'own', 'bowl', 'crow',
      'elbow', 'below', 'window', 'yellow', 'pillow', 'hollow',
    ],
  },

  oo: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '🌙',
    description: 'as in MOON',
    similar: ['ew', 'u-e'],
    words: [
      'moon', 'pool', 'food', 'boot', 'zoo', 'cool', 'fool', 'tool',
      'roof', 'root', 'loop', 'noon', 'boom', 'room', 'zoom', 'bloom',
      'broom', 'tooth', 'goose', 'moose', 'spoon', 'soon',
      'stool', 'school', 'hoop', 'troop',
    ],
  },

  oo_book: {
    set: 2, setLabel: 'Vowel Sound',
    display: 'oo',
    emoji: '📚',
    description: 'as in BOOK',
    similar: [],
    words: [
      'book', 'look', 'took', 'cook', 'hook', 'shook', 'foot', 'good',
      'wood', 'wool', 'hood', 'stood', 'brook', 'crook',
    ],
  },

  ar: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '🚗',
    description: 'as in CAR',
    similar: [],
    words: [
      'car', 'bar', 'tar', 'far', 'jar', 'star', 'dark', 'park', 'farm',
      'arm', 'art', 'cart', 'part', 'chart', 'hard', 'yard',
      'card', 'start', 'shark', 'spark', 'scarf',
      'march', 'large', 'party',
    ],
  },

  or: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '🚪',
    description: 'as in DOOR',
    similar: ['aw'],
    words: [
      'door', 'floor', 'store', 'shore', 'more', 'core', 'wore',
      'horn', 'corn', 'born', 'torn', 'fort', 'port', 'sort',
      'cord', 'fork', 'pork', 'storm', 'short', 'sport',
      'horse', 'north', 'torch',
    ],
  },

  air: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '🌬️',
    description: 'as in CHAIR',
    similar: [],
    words: [
      'air', 'hair', 'fair', 'pair', 'stair', 'chair', 'flair',
      'lair', 'repair', 'affair', 'unfair', 'midair',
      'aircraft', 'airline',
    ],
  },

  ir: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '🐦',
    description: 'as in BIRD',
    similar: ['ur', 'er'],
    words: [
      'bird', 'girl', 'stir', 'sir', 'firm', 'first', 'third', 'dirt',
      'shirt', 'birth', 'circle', 'circus', 'twirl', 'swirl', 'squirt',
    ],
  },

  ou: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '📢',
    description: 'as in SHOUT',
    similar: [],
    words: [
      'shout', 'out', 'loud', 'found', 'round', 'sound', 'ground', 'mouth',
      'south', 'count', 'cloud', 'proud', 'about',
      'house', 'mouse', 'couch', 'pouch', 'ouch',
      'doubt', 'trout', 'sprout', 'snout',
    ],
  },

  oy: {
    set: 2, setLabel: 'Vowel Sound',
    emoji: '🧸',
    description: 'as in TOY',
    similar: ['oi'],
    words: [
      'toy', 'boy', 'joy', 'soy', 'coy', 'ploy', 'enjoy', 'annoy',
      'destroy', 'royal', 'loyal', 'voyage', 'oyster',
      'employ', 'decoy', 'convoy', 'alloy',
    ],
  },

  // ── Set 3 Vowel Sounds ─────────────────────────────────────────────────
  ea: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '☕',
    description: 'as in TEA',
    similar: ['ee'],
    words: [
      'tea', 'sea', 'pea', 'read', 'bead', 'deal', 'heal',
      'meal', 'seal', 'beat', 'heat', 'meat', 'neat', 'seat',
      'team', 'cream', 'dream', 'stream', 'beach', 'reach',
      'peach', 'leaf', 'bean', 'lean', 'mean', 'clean',
    ],
  },

  oi: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '🪙',
    description: 'as in COIN',
    similar: ['oy'],
    words: [
      'coin', 'foil', 'coil', 'soil', 'oil', 'boil', 'toil', 'join',
      'joint', 'point', 'moist', 'noise', 'voice', 'choice', 'avoid',
    ],
  },

  ai: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '🚂',
    description: 'as in RAIN',
    similar: ['ay'],
    words: [
      'rain', 'tail', 'nail', 'sail', 'mail', 'main', 'pain', 'brain',
      'drain', 'grain', 'plain', 'stain', 'train', 'bait', 'wait', 'paid',
      'aim', 'waist', 'snail', 'trail',
      'fail', 'hail', 'paint', 'strain',
    ],
  },

  oa: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '🚣',
    description: 'as in BOAT',
    similar: ['ow', 'o-e'],
    words: [
      'boat', 'coat', 'road', 'toad', 'foam', 'load', 'coal', 'loaf',
      'loan', 'moan', 'oak', 'oat', 'soap', 'goat', 'moat', 'toast',
      'boast', 'coast', 'roast', 'float', 'groan', 'throat',
    ],
  },

  aw: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '🦁',
    description: 'as in CLAW',
    similar: ['or'],
    words: [
      'claw', 'draw', 'jaw', 'law', 'raw', 'saw', 'paw', 'thaw',
      'straw', 'crawl', 'yawn', 'dawn', 'fawn', 'drawn', 'awful',
      'hawk', 'shawl', 'squawk', 'sprawl', 'gnaw',
    ],
  },

  ur: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '👩‍⚕️',
    description: 'as in NURSE',
    similar: ['ir', 'er'],
    words: [
      'nurse', 'purse', 'fur', 'burn', 'turn', 'hurt', 'curl',
      'burst', 'curve', 'surf', 'turf', 'turkey', 'purple', 'turtle',
      'curtain', 'burger', 'blur', 'slur', 'spur', 'lurk',
    ],
  },

  er: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '📝',
    description: 'as in LETTER',
    similar: ['ir', 'ur'],
    words: [
      'letter', 'better', 'dinner', 'winter', 'summer', 'river', 'flower',
      'over', 'under', 'silver', 'finger', 'hammer', 'butter',
      'pepper', 'spider', 'tiger', 'ladder', 'sister', 'brother',
      'number', 'rubber', 'herd', 'verb', 'serve', 'nerve', 'fern',
    ],
  },

  'a-e': {
    set: 3, setLabel: 'Split Digraph',
    emoji: '🍰',
    description: 'as in CAKE',
    similar: ['ay', 'ai'],
    words: [
      'cake', 'make', 'take', 'bake', 'name', 'same', 'game', 'came',
      'lake', 'snake', 'plane', 'shape', 'grape', 'brave', 'save',
    ],
  },

  'i-e': {
    set: 3, setLabel: 'Split Digraph',
    emoji: '🪁',
    description: 'as in SMILE',
    similar: ['igh'],
    words: [
      'smile', 'time', 'like', 'bike', 'kite', 'five', 'drive', 'white',
      'shine', 'slide', 'prize', 'line', 'mine', 'quite',
    ],
  },

  'o-e': {
    set: 3, setLabel: 'Split Digraph',
    emoji: '🏠',
    description: 'as in HOME',
    similar: ['oa', 'ow'],
    words: [
      'home', 'bone', 'phone', 'stone', 'those', 'woke', 'joke', 'note',
      'rope', 'hope', 'nose', 'close', 'globe', 'smoke',
    ],
  },

  'u-e': {
    set: 3, setLabel: 'Split Digraph',
    emoji: '🦄',
    description: 'as in HUGE',
    similar: ['oo', 'ew'],
    words: [
      'huge', 'use', 'cute', 'tune', 'cube', 'flute', 'June', 'rule',
      'rude', 'dude', 'mule', 'fume', 'prune',
    ],
  },

  ew: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '🌬️',
    description: 'as in CHEW',
    similar: ['oo', 'u-e'],
    words: [
      'chew', 'new', 'flew', 'blew', 'grew', 'drew', 'crew', 'stew',
      'screw', 'threw', 'jewel', 'few',
    ],
  },

  are: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '🐻',
    description: 'as in CARE',
    similar: ['air'],
    words: [
      'care', 'share', 'dare', 'stare', 'scare', 'square', 'spare',
      'bare', 'flare', 'glare', 'prepare',
    ],
  },

  ire: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '🔥',
    description: 'as in FIRE',
    similar: ['igh', 'i-e'],
    words: [
      'fire', 'hire', 'wire', 'tire', 'spire', 'inspire', 'bonfire',
      'admire', 'retire', 'entire',
    ],
  },

  ear: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '👂',
    description: 'as in HEAR',
    similar: [],
    words: [
      'ear', 'hear', 'dear', 'fear', 'near', 'clear', 'year', 'beard',
      'spear', 'appear',
    ],
  },

  ure: {
    set: 3, setLabel: 'Vowel Sound',
    emoji: '💎',
    description: 'as in PURE',
    similar: [],
    words: [
      'pure', 'cure', 'sure', 'secure', 'mature', 'picture',
      'mixture', 'adventure',
    ],
  },

  ow_brown: {
    set: 3, setLabel: 'Vowel Sound',
    display: 'ow',
    emoji: '🟤',
    description: 'as in BROWN',
    similar: ['ou'],
    words: [
      'brown', 'down', 'town', 'cow', 'now', 'how', 'owl', 'crowd',
      'clown', 'flower', 'shower', 'powder',
    ],
  },
}

const SOUND_KEYS = Object.keys(SOUND_BANK)

function getActiveSoundKeys(sessionsPlayed) {
  if (sessionsPlayed >= 8) return SOUND_KEYS
  if (sessionsPlayed >= 5) return SOUND_KEYS.filter(k => SOUND_BANK[k].set <= 2)
  if (sessionsPlayed >= 3) return SOUND_KEYS.filter(k => SOUND_BANK[k].set <= 1)
  return SOUND_KEYS.filter(k => SOUND_BANK[k].set === 0)
}

function getSoundSetLevel(sessionsPlayed) {
  if (sessionsPlayed >= 8) return 3
  if (sessionsPlayed >= 5) return 2
  if (sessionsPlayed >= 3) return 1
  return 0
}

const SOUND_SPEECH_CUES = {
  // Set 0 — single letters (pure sounds, no schwa)
  m:   { prompt: 'mmm, as in mat' },
  a:   { prompt: 'a, as in cat' },
  s:   { prompt: 'sss, as in sun' },
  d:   { prompt: 'd, as in dog' },
  t:   { prompt: 't, as in tap' },
  i:   { prompt: 'i, as in sit' },
  n:   { prompt: 'n, as in net' },
  p:   { prompt: 'p, as in pig' },
  g:   { prompt: 'g, as in got' },
  o:   { prompt: 'o, as in dog' },
  c:   { prompt: 'c, as in cat' },
  k:   { prompt: 'k, as in kit' },
  u:   { prompt: 'u, as in cup' },
  b:   { prompt: 'b, as in bag' },
  f:   { prompt: 'fff, as in fan' },
  e:   { prompt: 'e, as in bed' },
  l:   { prompt: 'lll, as in leg' },
  h:   { prompt: 'h, as in hat' },
  r:   { prompt: 'rrr, as in rat' },
  j:   { prompt: 'j, as in jab' },
  v:   { prompt: 'vvv, as in van' },
  y:   { prompt: 'y, as in yes' },
  w:   { prompt: 'w, as in wig' },
  z:   { prompt: 'zzz, as in zip' },
  x:   { prompt: 'x says ks, as in fox' },
  // Set 1
  sh:  { prompt: 'shhh, as in ship' },
  th:  { prompt: 'th, as in think' },
  ch:  { prompt: 'ch, as in chip' },
  qu:  { prompt: 'qu, as in queen' },
  ng:  { prompt: 'ng, as at the end of ring' },
  nk:  { prompt: 'nk, as at the end of sink' },
  ay:  { prompt: 'ay, as in play' },
  ee:  { prompt: 'ee, as in tree' },
  igh: { prompt: 'eye, as in light' },
  ow:  { prompt: 'oh, as in snow' },
  oo:  { prompt: 'oo, as in moon' },
  oo_book: { prompt: 'oo, as in book' },
  ar:  { prompt: 'ar, as in car' },
  or:  { prompt: 'or, as in door' },
  air: { prompt: 'air, as in chair' },
  ir:  { prompt: 'er, as in bird' },
  ou:  { prompt: 'ow, as in shout' },
  oy:  { prompt: 'oy, as in toy' },
  ea:  { prompt: 'ee, as in tea' },
  oi:  { prompt: 'oy, as in coin' },
  ai:  { prompt: 'ay, as in rain' },
  oa:  { prompt: 'oh, as in boat' },
  aw:  { prompt: 'or, as in claw' },
  ur:  { prompt: 'er, as in nurse' },
  er:  { prompt: 'er, as in letter' },
  'a-e': { prompt: 'ay, as in cake' },
  'i-e': { prompt: 'eye, as in smile' },
  'o-e': { prompt: 'oh, as in home' },
  'u-e': { prompt: 'you, as in huge' },
  ew: { prompt: 'oo, as in chew' },
  are: { prompt: 'air, as in care' },
  ire: { prompt: 'ire, as in fire' },
  ear: { prompt: 'ear, as in hear' },
  ure: { prompt: 'ure, as in pure' },
  ow_brown: { prompt: 'ow, as in brown' },
}

// IPA representations for pure-sound SSP phonics (SSML phoneme tags)
const PHONEME_IPA = {
  // Set 0 — single letters
  m: 'm', a: 'æ', s: 's', d: 'd', t: 't', i: 'ɪ', n: 'n', p: 'p',
  g: 'ɡ', o: 'ɒ', c: 'k', k: 'k', u: 'ʌ', b: 'b', f: 'f', e: 'ɛ',
  l: 'l', h: 'h', r: 'ɹ', j: 'dʒ', v: 'v', y: 'j', w: 'w', z: 'z', x: 'ks',
  // Set 1+
  sh: 'ʃ', th: 'θ', ch: 'tʃ', qu: 'kw', ng: 'ŋ', nk: 'ŋk',
  ay: 'eɪ', ee: 'iː', igh: 'aɪ', ow: 'əʊ', oo: 'uː', oo_book: 'ʊ',
  ar: 'ɑː', or: 'ɔː', air: 'eə', ir: 'ɜː', ou: 'aʊ', oy: 'ɔɪ',
  ea: 'iː', oi: 'ɔɪ', ai: 'eɪ', oa: 'əʊ', aw: 'ɔː', ur: 'ɜː', er: 'ə',
  'a-e': 'eɪ', 'i-e': 'aɪ', 'o-e': 'əʊ', 'u-e': 'juː',
  ew: 'juː', are: 'eə', ire: 'aɪə', ear: 'ɪə', ure: 'jʊə', ow_brown: 'aʊ',
}

function getSoundSpeechCue(key) {
  return SOUND_SPEECH_CUES[key] || { prompt: key }
}

function buildSoundInstruction(key) {
  // Text fallback: phoneme cue first (SSP methodology), then the task
  return `${getSoundSpeechCue(key).prompt}. Find a word with this sound.`
}

function buildPhonemeOnlySSML(key) {
  const ipa = PHONEME_IPA[key]
  if (!ipa) return null
  const display = getSoundDisplay(key)
  // Pure isolated phoneme at -25% — for tapping the phoneme card
  return `<prosody rate="-25%"><phoneme alphabet="ipa" ph="${ipa}">${display}</phoneme></prosody>`
}

function buildSoundInstructionSSML(key) {
  const ipa = PHONEME_IPA[key]
  if (!ipa) return null
  const display = getSoundDisplay(key)
  // SSP methodology: say the sound in isolation first, pause, then give the task, repeat the sound
  return `<prosody rate="-25%"><phoneme alphabet="ipa" ph="${ipa}">${display}</phoneme></prosody><break time="450ms"/>Find a word with this sound.<break time="300ms"/><prosody rate="-25%"><phoneme alphabet="ipa" ph="${ipa}">${display}</phoneme></prosody>.`
}

function buildRetrySSML(key) {
  const ipa = PHONEME_IPA[key]
  if (!ipa) return null
  const display = getSoundDisplay(key)
  return `Not quite. The sound is<break time="200ms"/><prosody rate="-25%"><phoneme alphabet="ipa" ph="${ipa}">${display}</phoneme></prosody>.<break time="300ms"/>Try again.`
}

function buildCorrectWithContextSSML(key, word) {
  const ipa = PHONEME_IPA[key]
  const display = getSoundDisplay(key)
  if (!ipa) return null
  return `Yes! Can you hear the<break time="150ms"/><prosody rate="-25%"><phoneme alphabet="ipa" ph="${ipa}">${display}</phoneme></prosody><break time="150ms"/>in ${word}? Brilliant!`
}

function getSoundDisplay(key) {
  return SOUND_BANK[key]?.display || key
}

// ── Sound Buttons Blending (Reception-style oral blending) ───────────────────
// Each word is segmented into the phoneme keys above so every button tap plays
// the pure sound via PHONEME_IPA. Tier 0 = CVC with Set 0 sounds; Tier 1 adds
// Special Friends / vowel digraphs once the child has played a few sessions.
const BLEND_WORDS_T0 = [
  { word: 'sun', emoji: '☀️', sounds: ['s', 'u', 'n'] },
  { word: 'cat', emoji: '🐱', sounds: ['c', 'a', 't'] },
  { word: 'dog', emoji: '🐶', sounds: ['d', 'o', 'g'] },
  { word: 'pig', emoji: '🐷', sounds: ['p', 'i', 'g'] },
  { word: 'hat', emoji: '🎩', sounds: ['h', 'a', 't'] },
  { word: 'cup', emoji: '🥤', sounds: ['c', 'u', 'p'] },
  { word: 'bed', emoji: '🛏️', sounds: ['b', 'e', 'd'] },
  { word: 'bus', emoji: '🚌', sounds: ['b', 'u', 's'] },
  { word: 'fox', emoji: '🦊', sounds: ['f', 'o', 'x'] },
  { word: 'map', emoji: '🗺️', sounds: ['m', 'a', 'p'] },
  { word: 'leg', emoji: '🦵', sounds: ['l', 'e', 'g'] },
  { word: 'web', emoji: '🕸️', sounds: ['w', 'e', 'b'] },
  { word: 'van', emoji: '🚐', sounds: ['v', 'a', 'n'] },
  { word: 'ten', emoji: '🔟', sounds: ['t', 'e', 'n'] },
  { word: 'mug', emoji: '☕', sounds: ['m', 'u', 'g'] },
  { word: 'pen', emoji: '🖊️', sounds: ['p', 'e', 'n'] },
  { word: 'bug', emoji: '🐛', sounds: ['b', 'u', 'g'] },
  { word: 'nut', emoji: '🥜', sounds: ['n', 'u', 't'] },
  { word: 'pan', emoji: '🍳', sounds: ['p', 'a', 'n'] },
  { word: 'jet', emoji: '✈️', sounds: ['j', 'e', 't'] },
]
const BLEND_WORDS_T1 = [
  { word: 'ship',  emoji: '🚢', sounds: ['sh', 'i', 'p'] },
  { word: 'fish',  emoji: '🐟', sounds: ['f', 'i', 'sh'] },
  { word: 'moon',  emoji: '🌙', sounds: ['m', 'oo', 'n'] },
  { word: 'rain',  emoji: '🌧️', sounds: ['r', 'ai', 'n'] },
  { word: 'boat',  emoji: '⛵', sounds: ['b', 'oa', 't'] },
  { word: 'sheep', emoji: '🐑', sounds: ['sh', 'ee', 'p'] },
  { word: 'chip',  emoji: '🍟', sounds: ['ch', 'i', 'p'] },
  { word: 'star',  emoji: '⭐', sounds: ['s', 't', 'ar'] },
  { word: 'coin',  emoji: '🪙', sounds: ['c', 'oi', 'n'] },
  { word: 'tree',  emoji: '🌳', sounds: ['t', 'r', 'ee'] },
  { word: 'feet',  emoji: '🦶', sounds: ['f', 'ee', 't'] },
  { word: 'shark', emoji: '🦈', sounds: ['sh', 'ar', 'k'] },
]

function getBlendPool(sessionsPlayed) {
  return sessionsPlayed >= 3 ? [...BLEND_WORDS_T0, ...BLEND_WORDS_T1] : BLEND_WORDS_T0
}

function buildBlendSSML(sounds, word) {
  // Slow segmented sounds with gaps, then the whole word — classic oral blending
  const parts = sounds.map(k =>
    `<prosody rate="-25%"><phoneme alphabet="ipa" ph="${PHONEME_IPA[k]}">${getSoundDisplay(k)}</phoneme></prosody>`
  )
  return `${parts.join('<break time="400ms"/>')}<break time="600ms"/>${word}!`
}

function makeBlendOptions(target, pool) {
  const others = shuffle(pool.filter(w => w.word !== target.word)).slice(0, 2)
  return shuffle([target, ...others])
}

function BlendSoundTile({ soundKey, index, phase, isTapped, isNext, reducedMotion, onTap }) {
  const display = getSoundDisplay(soundKey)
  const joined = phase === 'blend'
  const revealed = phase === 'pick' || phase === 'reveal'
  const animate = reducedMotion
    ? { y: 0, rotateX: 0, rotateY: 0, scale: 1 }
    : joined
    ? { y: 0, rotateX: 0, rotateY: (index - 1) * -4, scale: 1 }
    : isNext
      ? { y: 0, rotateX: 0, rotateY: 0, scale: 1 }
      : isTapped
        ? { y: -5, rotateX: -8, rotateY: 0, scale: 1 }
        : { y: 0, rotateX: 0, rotateY: 0, scale: 1 }

  return (
    <motion.button
      layout
      data-testid={`blend-sound-tile-${index}`}
      data-sound-state={joined ? 'joined' : isTapped ? 'pressed' : isNext ? 'next' : revealed ? 'heard' : 'waiting'}
      type="button"
      aria-label={`Sound ${display}`}
      onClick={onTap}
      disabled={phase !== 'tap'}
      animate={animate}
      whileTap={phase === 'tap' && !reducedMotion ? { y: 5, scale: .94, rotateX: 8 } : {}}
      transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 310, damping: 22 }}
      className="relative min-h-[72px] min-w-[70px] touch-manipulation rounded-[18px] px-2 pb-2 pt-1 font-bubble focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffe66d] sm:min-h-[82px] sm:min-w-[82px]"
      style={{
        perspective: 600,
        transformStyle: 'preserve-3d',
        color: isTapped || joined || revealed ? '#0b6d66' : '#ffffff',
      }}
    >
      {isNext && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[20px] border-[3px] border-[#ffe45b]"
          animate={reducedMotion ? { opacity: .75 } : { scale: [1, 1.12, 1], opacity: [.9, .15, .9] }}
          transition={reducedMotion ? { duration: 0 } : { duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <span
        aria-hidden="true"
        className="absolute inset-x-1 bottom-0 h-[66px] rounded-[18px]"
        style={{
          background: isTapped || joined || revealed ? '#b9eadb' : '#087b75',
          boxShadow: joined
            ? '0 0 0 2px rgba(255,255,255,.75), 0 10px 20px rgba(4,70,67,.28)'
            : '0 8px 0 #075e59, 0 13px 20px rgba(4,70,67,.3)',
        }}
      />
      <span
        className="relative z-10 flex min-h-[62px] flex-col items-center justify-center rounded-[15px] border-2 px-2"
        style={{
          background: isTapped || joined || revealed
            ? 'linear-gradient(155deg,#ffffff,#dcfff4)'
            : 'linear-gradient(155deg,rgba(255,255,255,.42),rgba(255,255,255,.16))',
          borderColor: isNext ? '#ffe45b' : 'rgba(255,255,255,.82)',
          boxShadow: 'inset 0 2px 0 rgba(255,255,255,.7)',
        }}
      >
        <span style={{ fontSize: display.length > 2 ? 22 : 31 }}>{display}</span>
        <span className="mt-0.5 text-[10px] leading-none" style={{ opacity: isTapped || joined || revealed ? 1 : .65 }}>
          {isTapped || joined || revealed ? 'SOUND ON' : 'TAP'}
        </span>
      </span>
    </motion.button>
  )
}

function MapWordReveal({ reducedMotion }) {
  return (
    <motion.section
      data-testid="map-3d-reveal"
      aria-label="The word map comes alive"
      className="relative mx-4 mt-4 min-h-[285px] overflow-hidden rounded-[28px] border-[3px] border-[#ffd458] bg-[#dff7ff] shadow-[0_18px_40px_rgba(23,83,101,.2)]"
      initial={reducedMotion ? false : { opacity: 0, y: 28, scale: .88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 210, damping: 18 }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_75%,#fff8aa_0%,#c9f2ed_42%,#88d8f0_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-[#75c970]" />
      <motion.div
        aria-hidden="true"
        className="absolute left-[12%] top-[12%] text-2xl"
        animate={reducedMotion ? {} : { x: [0, 85, 155, 220], y: [55, 4, 48, 8], rotate: [0, 70, 150, 230], scale: [1, 1.2, .9, 1.25] }}
        transition={{ duration: 2.2, ease: 'easeInOut' }}
      >
        ⭐
      </motion.div>
      <motion.img
        src="/sound-pop-map-3d-v1.webp"
        alt="A colourful open map with a path, bridge, river and star"
        className="absolute inset-x-0 bottom-8 mx-auto h-[220px] w-[92%] object-contain drop-shadow-2xl"
        initial={reducedMotion ? false : { y: 100, rotateX: 65, scale: .7, opacity: 0 }}
        animate={{ y: 0, rotateX: 0, scale: 1, opacity: 1 }}
        transition={{ delay: reducedMotion ? 0 : .08, type: 'spring', stiffness: 170, damping: 17 }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-3 mx-auto flex w-fit items-center gap-1 rounded-full bg-[#3b174d]/90 px-5 py-2 font-bubble text-xl uppercase text-white shadow-lg"
        initial={reducedMotion ? false : { y: 25, opacity: 0, scale: .7 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ delay: reducedMotion ? 0 : .45, type: 'spring' }}
      >
        <span className="text-[#ffe65a]">m</span><span>·</span><span className="text-[#8ff1d2]">a</span><span>·</span><span className="text-[#ff9ac5]">p</span><span className="ml-1">map!</span>
      </motion.div>
    </motion.section>
  )
}

// ── Avatar-specific themes ─────────────────────────────────────────────────────
const AVATAR_THEMES = {
  yaagvi: {
    intro: 'Sound Pop with Yaagvi.',
    correct: ['Great listening!', 'Yes, that is it!', 'Brilliant sound work!', 'You found it!'],
    wrong:   ['Try again, listen carefully.', 'Not quite. I am here with you.'],
  },
  rumi: {
    intro: 'Sound Pop — Pop Star Edition! 🎤',
    correct: ['⭐ Pop star move!', '🎵 Hit it!', '🎤 Superstar!', '🌟 You are on fire!'],
    wrong:   ['Keep going, you have got this! 🎵', 'Listen again! 🎤'],
  },
  bloom: {
    intro: 'Sound Pop — Muddy Puddles! 🐷',
    correct: ['🐷 Oink-credible!', '🌸 Brilliant!', '💕 Well done!', '🎀 You are amazing!'],
    wrong:   ['Try again, you are nearly there! 🐷', 'Listen carefully! 🌸'],
  },
  aurora: {
    intro: 'Sound Pop — Ice Crystal Sounds! ❄️',
    correct: ['❄️ Ice cold correct!', '⛄ Frozen fantastic!', '💙 Brilliant!', '🔮 Magic!'],
    wrong:   ['You can do it, ice queen! ❄️', 'Listen again! 💙'],
  },
  marina: {
    intro: 'Sound Pop — Ocean Wave Sounds! 🌊',
    correct: ['🌊 Wave rider!', '🐚 Shell-tastic!', '🌺 Brilliant!', '⛵ Sailing through!'],
    wrong:   ['Ride the wave again! 🌊', 'Listen once more! 🐚'],
  },
}

const BUMI_THEME = { ...AVATAR_THEMES.yaagvi, intro: 'Sound Pop with Bumi.' }
function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5) }

function makeQuestion(targetKey, usedMap, activeSoundKeys, sessionsPlayed = 0, progress = {}) {
  const bank = SOUND_BANK[targetKey]

  // Build pool excluding already-used words for this sound this session
  const used = usedMap[targetKey] || new Set()
  let pool = bank.words.filter(w => !used.has(w))
  if (pool.length === 0) {
    usedMap[targetKey] = new Set()
    pool = [...bank.words]
  }

  // Daily-seeded so the word picked for a given sound varies day to day,
  // shifts as words get used up within the session, and changes on a replay.
  const recent=new Set(getSkillJourney(progress,'phonics').recentQuestions||[])
  const history={...progress.learningHistory}
  for(const candidate of pool)if(recent.has(questionSignature('phonics',`${targetKey}:${candidate}`))&&!history[`phonics:${targetKey}:${candidate}`])history[`phonics:${targetKey}:${candidate}`]={seenAt:1}
  const targetWord=pickFreshQuestions(pool,{history,moduleId:'phonics',size:1,keyOf:word=>`${targetKey}:${word}`,seed:dailySeedFor(`soundpop-word-${targetKey}`)+used.size*97+sessionsPlayed*7919})[0]

  const distractors = selectSoundDistractors(SOUND_BANK, targetKey, targetWord, activeSoundKeys || SOUND_KEYS)

  return { targetKey, targetWord, choices: shuffle([targetWord, ...distractors]) }
}

export default function SoundPop({ avatar, progress, onAddStars, onBack, profileName, starterMission, onUpdateProgress }) {
  const companion = useLearningCompanion()
  const [guidedMission] = useState(() => starterMission || null)
  const guidedStarted = useRef(false)
  const theme       = THEMES[avatar] || THEMES.rumi
  const avatarTheme = companion === 'bumi' ? BUMI_THEME : AVATAR_THEMES[avatar] || AVATAR_THEMES.rumi
  const { speak, stopSpeaking } = useSpeech()
  const reducedMotion = useReducedMotion()
  const usedMapRef  = useRef({})

  const sessionsPlayed = progress?.phonics?.sessionsPlayed || 0
  const activeSoundKeys = useRef(guidedMission ? ['m', 'a', 's', 't', 'i', 'n', 'p'] : getActiveSoundKeys(sessionsPlayed)).current
  const soundSetLevel = getSoundSetLevel(sessionsPlayed)

  // Daily-seeded rotation through active sounds so the sequence of sounds
  // practised differs from day to day instead of pure Math.random repeats.
  const soundQueueRef = useRef([])
  const lastSoundRef = useRef(null)
  const soundCycleRef = useRef(0)

  const [mode, setMode] = useState(null) // null = chooser | 'pop' | 'blend'

  const [question,    setQuestion]    = useState(null)
  const [selected,    setSelected]    = useState(null)
  const [score,            setScore]            = useState(0)
  const [correctAnswers,   setCorrectAnswers]   = useState(0)
  const [streak,           setStreak]           = useState(0)
  const [feedback,         setFeedback]         = useState(null)
  const [round,            setRound]            = useState(1)
  const [wrongSounds,      setWrongSounds]      = useState([])
  const [consecutiveWrong, setConsecutiveWrong] = useState(0)
  const [showHint,         setShowHint]         = useState(false)
  const roundHadWrongRef = useRef(false)
  const supportedAnswersRef = useRef(0)
  const choiceLockedRef = useRef(false)
  const totalRounds = guidedMission ? 5 : 10
  const timers = useVisibilityTimers()
  const { track, clearAll } = timers
  const activeRef = useRef(true)
  const questionSignaturesRef = useRef(new Set())
  const progressRef=useRef(progress)
  progressRef.current=progress
  const recordQuestion=useQuestionHistory('phonics',mode==='pop'&&question?`${question.targetKey}:${question.targetWord}`:null,onUpdateProgress)
  const { reaction: yaagviReaction, react: reactYaagvi } = useYaagviReactions({
    activityKey: `${mode || 'menu'}-${round}-${question?.targetKey || ''}-${selected || ''}`,
    active: mode === 'pop' && Boolean(question) && selected === null,
  })

  useLayoutEffect(() => {
    activeRef.current = true
    return () => { activeRef.current = false; clearAll() }
  }, [clearAll])

  const leave = () => {
    activeRef.current = false
    clearAll()
    stopSpeaking()
    onBack()
  }

  const defer = useCallback((fn, ms) => {
    track(() => { if (activeRef.current) fn() }, ms)
  }, [track])

  const pickNextSound = useCallback(() => {
    if (soundQueueRef.current.length === 0) {
      soundCycleRef.current += 1
      soundQueueRef.current = seededShuffle(
        activeSoundKeys,
        dailySeedFor(`soundpop-order-${sessionsPlayed}`) + soundCycleRef.current * 17
      )
    }
    let next = soundQueueRef.current.shift()
    // Avoid practising the same sound twice in a row when an alternative exists
    if (next === lastSoundRef.current && soundQueueRef.current.length > 0) {
      soundQueueRef.current.push(next)
      next = soundQueueRef.current.shift()
    }
    lastSoundRef.current = next
    return next
  }, [activeSoundKeys, sessionsPlayed])

  const nextRound = useCallback((forceKey) => {
    roundHadWrongRef.current = false
    choiceLockedRef.current = false
    const key = forceKey || pickNextSound()
    const q   = makeQuestion(key, usedMapRef.current, activeSoundKeys, sessionsPlayed,progressRef.current)
    if (!usedMapRef.current[key]) usedMapRef.current[key] = new Set()
    usedMapRef.current[key].add(q.targetWord)
    setQuestion(q)
    questionSignaturesRef.current.add(questionSignature('phonics', `${q.targetKey}:${q.targetWord}`))
    setSelected(null)
    setFeedback(null)
    reactYaagvi('question')
  }, [pickNextSound, reactYaagvi])

  const startPop = () => {
    setMode('pop')
    nextRound(pickNextSound())
    reactYaagvi('listen')
  }

  // ── Sound Buttons Blending state ──
  const BLEND_ROUNDS = 6
  const blendPoolRef = useRef([])
  const blendSessionRef = useRef([])
  const [blendRound,   setBlendRound]   = useState(0)
  const [blendWord,    setBlendWord]    = useState(null)
  const [blendTapped,  setBlendTapped]  = useState(0)
  const [blendPhase,   setBlendPhase]   = useState('tap') // tap | blend | pick | reveal
  const [blendOptions, setBlendOptions] = useState([])
  const [blendPicked,  setBlendPicked]  = useState(null)
  const [blendScore,   setBlendScore]   = useState(0)
  const [blendDone,    setBlendDone]    = useState(false)

  useQuestionHistory('phonics-blend', mode === 'blend' && !blendDone ? blendWord?.word : null, onUpdateProgress)

  const startBlend = () => {
    roundHadWrongRef.current = false
    choiceLockedRef.current = false
    supportedAnswersRef.current = 0
    setCorrectAnswers(0)
    setWrongSounds([])
    const pool = getBlendPool(sessionsPlayed)
    blendPoolRef.current = pool
    blendSessionRef.current = pickFreshQuestions(pool, { history: progressRef.current?.learningHistory, moduleId: 'phonics-blend', keyOf: item => item.word, size: BLEND_ROUNDS, seed: Date.now() })
    setMode('blend')
    setBlendRound(0)
    setBlendScore(0)
    setBlendWord(blendSessionRef.current[0])
    setBlendTapped(0)
    setBlendPicked(null)
    setBlendPhase('tap')
    speak('Sound buttons! Tap each sound button, then squash them together to make a word!', { mood: 'instruct', voice: 'gb' })
    reactYaagvi('blend')
  }

  const handleSoundTap = (i) => {
    if (blendPhase !== 'tap' || !blendWord) return
    const key = blendWord.sounds[i]
    speak(getSoundDisplay(key), { mood: 'phonics', voice: 'gb', ssmlInner: buildPhonemeOnlySSML(key) })
    if (i === blendTapped) {
      const done = i + 1 === blendWord.sounds.length
      setBlendTapped(i + 1)
      reactYaagvi(done ? 'correct' : 'blend')
    }
  }

  const speakBlendInstruction = () => {
    if (!blendWord) return
    if (blendPhase === 'tap') {
      const allTapped = blendTapped >= blendWord.sounds.length
      speak(allTapped ? 'Now squash the sounds together!' : 'Tap each sound button in order', { mood: 'instruct', voice: 'gb' })
    } else if (blendPhase === 'pick') {
      speak(`Which picture is "${blendWord.word}"?`, { mood: 'question', voice: 'gb' })
    } else if (blendPhase === 'blend') {
      speak(
        `${blendWord.sounds.map(getSoundDisplay).join(', ')}, ${blendWord.word}!`,
        { mood: 'phonics', voice: 'gb', ssmlInner: buildBlendSSML(blendWord.sounds, blendWord.word) }
      )
    }
  }

  const handleBlend = () => {
    if (!blendWord) return
    setBlendPhase('blend')
    reactYaagvi('listen')
    speak(
      `${blendWord.sounds.map(getSoundDisplay).join(', ')}, ${blendWord.word}!`,
      { mood: 'phonics', voice: 'gb', ssmlInner: buildBlendSSML(blendWord.sounds, blendWord.word) }
    )
    const wait = blendWord.sounds.length * 850 + 1500
    defer(() => {
      setBlendOptions(makeBlendOptions(blendWord, blendPoolRef.current))
      setBlendPhase('pick')
      speak(`Which picture is "${blendWord.word}"?`, { mood: 'question', voice: 'gb' })
    }, wait)
  }

  const handleBlendPick = (opt) => {
    if (choiceLockedRef.current || blendPhase !== 'pick' || blendPicked !== null || !blendWord) return
    choiceLockedRef.current = true
    setBlendPicked(opt.word)
    if (opt.word === blendWord.word) {
      const newScore = blendScore + 1
      const newCorrectAnswers = correctAnswers + (roundHadWrongRef.current ? 0 : 1)
      setCorrectAnswers(newCorrectAnswers)
      if (roundHadWrongRef.current) supportedAnswersRef.current++
      setBlendScore(newScore)
      confetti({ particleCount: 70, spread: 90, origin: { x: 0.5, y: 0.5 }, colors: ['#FFD700', '#34D399', '#38BDF8'] })
      reactYaagvi('correct', { streak: newScore % 3 === 0 ? 3 : 1 })
      setBlendPhase('reveal')
      speakThenAdvance(speak, `Yes! ${blendWord.word}! You blended it!`, { mood: 'celebrate', voice: 'gb' }, () => {
        const next = blendRound + 1
        if (next >= BLEND_ROUNDS) {
          setBlendDone(true)
          const completion = buildSoundPopCompletion({
            totalRounds: BLEND_ROUNDS,
            correctAnswers: newCorrectAnswers,
            supportedAnswers: supportedAnswersRef.current,
            bonusStars: newScore,
            wrongSounds,
            questionSignatures: [...questionSignaturesRef.current],
          })
          speak(`Amazing ${profileName || 'superstar'}! You blended ${newScore} words! You are a blending champion!`, { mood: 'celebrate' })
          onAddStars('phonics', completion.stars, completion.sessionData)
          reactYaagvi('complete')
        } else {
          setBlendRound(next)
          roundHadWrongRef.current = false
          choiceLockedRef.current = false
          setBlendWord(blendSessionRef.current[next])
          setBlendTapped(0)
          setBlendPicked(null)
          setBlendPhase('tap')
          reactYaagvi('blend')
          defer(() => {
            speak('Tap each sound button in order', { mood: 'instruct', voice: 'gb' })
          }, 450)
        }
      }, null, { minMs: blendWord.word === 'map' ? 2800 : 1800, maxMs: 6000, scheduler: timers, isActive: () => activeRef.current })
    } else {
      if (!roundHadWrongRef.current) setWrongSounds(prev => [...prev, `blend:${blendWord.word}`])
      roundHadWrongRef.current = true
      reactYaagvi('wrong', { attempt: 1 })
      speakThenAdvance(speak, 'Not quite. Listen again!', { mood: 'phonics', voice: 'gb', ssmlInner: `Not quite.<break time="300ms"/>${buildBlendSSML(blendWord.sounds, blendWord.word)}` }, () => {
        setBlendPicked(null)
        choiceLockedRef.current = false
      }, null, { minMs: 1000, maxMs: 6000, scheduler: timers, isActive: () => activeRef.current })
    }
  }

  useEffect(() => {
    if (!question) return
    defer(() => {
      speak(buildSoundInstruction(question.targetKey), { mood: 'phonics', voice: 'gb', ssmlInner: buildSoundInstructionSSML(question.targetKey) })
    }, 600)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.targetKey, question?.targetWord])

  const handleChoice = useCallback((word) => {
    if (choiceLockedRef.current || selected !== null) return
    choiceLockedRef.current = true
    setSelected(word)

    const correct = word === question.targetWord
    recordQuestion({firstTry:correct&&!roundHadWrongRef.current})

    if (correct) {
      const bonus = streak >= 2 ? 2 : 1
      const newScore = score + bonus
      const newCorrectAnswers = correctAnswers + (roundHadWrongRef.current ? 0 : 1)
      if (roundHadWrongRef.current) supportedAnswersRef.current++
      setScore(newScore)
      setCorrectAnswers(newCorrectAnswers)
      setStreak(s => s + 1)
      setConsecutiveWrong(0)
      const msg = avatarTheme.correct[Math.floor(Math.random() * avatarTheme.correct.length)]
      setFeedback({ type: 'correct', msg: streak >= 2 ? `🔥 ${streak + 1} streak! ${msg}` : msg })
      confetti({ particleCount: 70, spread: 90, origin: { x: 0.5, y: 0.5 }, colors: ['#FFD700', '#FF6B9D', '#38BDF8'] })
      reactYaagvi('correct', { streak: streak + 1, isFinal: round >= totalRounds })

      // Reinforce phoneme awareness: "Can you hear /sh/ in shell?"
      speakThenAdvance(speak,
        `Can you hear the ${getSoundSpeechCue(question.targetKey).prompt} in ${word}? Brilliant!`,
        { mood: 'celebrate', voice: 'gb', ssmlInner: buildCorrectWithContextSSML(question.targetKey, word) },
        () => {
          if (round >= totalRounds) {
            setRound(totalRounds + 1)
            const name = profileName || 'Superstar'
            const completion = buildSoundPopCompletion({
              totalRounds,
              correctAnswers: newCorrectAnswers,
              supportedAnswers: supportedAnswersRef.current,
              bonusStars: newScore,
              wrongSounds,
              questionSignatures: [...questionSignaturesRef.current],
            })
            speak(`Amazing ${name}! You scored ${newScore} stars! You are a phonics superstar!`, { mood: 'celebrate' })
            onAddStars('phonics', completion.stars, completion.sessionData)
            reactYaagvi('complete')
          } else {
            setRound(r => r + 1)
            nextRound()
          }
        }, null, { minMs: 1400, maxMs: 6000, scheduler: timers, isActive: () => activeRef.current })
    } else {
      const newWrong = consecutiveWrong + 1
      setStreak(0)
      setConsecutiveWrong(newWrong)
      if (!roundHadWrongRef.current) setWrongSounds(prev => [...prev, question.targetKey])
      roundHadWrongRef.current = true
      const msg = avatarTheme.wrong[Math.floor(Math.random() * avatarTheme.wrong.length)]
      setFeedback({ type: 'wrong', msg })
      reactYaagvi('wrong', { attempt: newWrong })

      speakThenAdvance(speak,
        `Not quite. Listen for the ${getSoundSpeechCue(question.targetKey).prompt}. Can you find it?`,
        { mood: 'phonics', voice: 'gb', ssmlInner: buildRetrySSML(question.targetKey) },
        () => {
          if (newWrong >= 2) {
            setShowHint(true)
          } else {
            setSelected(null)
            setFeedback(null)
            choiceLockedRef.current = false
          }
        }, null, { minMs: 1600, maxMs: 6000, scheduler: timers, isActive: () => activeRef.current })
    }
  }, [selected, question, streak, score, correctAnswers, consecutiveWrong, round, totalRounds, wrongSounds,
      speak, nextRound, onAddStars, avatarTheme, profileName, reactYaagvi])

  const playInstruction = () => {
    if (!question) return
    speak(buildSoundInstruction(question.targetKey), { mood: 'phonics', voice: 'gb', ssmlInner: buildSoundInstructionSSML(question.targetKey) })
  }

  const retryAfterHint = () => {
    setShowHint(false)
    setConsecutiveWrong(0)
    setSelected(null)
    setFeedback(null)
    choiceLockedRef.current = false
    reactYaagvi('listen')
  }

  useEffect(() => {
    if (!guidedMission || guidedStarted.current) return
    guidedStarted.current = true
    startPop()
  }, [guidedMission])

  const playPhonemeOnly = () => {
    if (!question) return
    speak(getSoundDisplay(question.targetKey), { voice: 'gb', ssmlInner: buildPhonemeOnlySSML(question.targetKey) })
  }

  if (round > totalRounds || blendDone) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6"
        style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          className="text-center"
        >
          <InteractiveYaagvi reaction={yaagviReaction} placement="inline" />
          <h2 className="font-bubble text-4xl shimmer-text mb-2">
            {profileName ? `Amazing ${profileName}!` : 'Amazing!'}
          </h2>
          <p className="font-round text-xl mb-4" style={{ color: theme.text }}>
            {blendDone
              ? <>You blended <span className="font-bold text-yellow-500">{blendScore} words ⭐</span>!</>
              : <>You scored <span className="font-bold text-yellow-500">{score} ⭐</span> stars!</>}
          </p>
          <AdventureCompleteBanner icon="🎤" />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={leave}
            className="bubble-btn px-8 py-4 text-xl"
            style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}
          >
            Return to Treasure Map →
          </motion.button>
        </motion.div>
      </div>
    )
  }

  // ── Mode chooser ──
  if (mode === null) {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
        <div className="flex items-center px-4 pt-safe pb-2">
          <motion.button aria-label="Back to adventure" whileTap={{ scale: 0.9 }} onClick={leave}
            className="w-10 h-10 rounded-full flex items-center justify-center shadow"
            style={{ background: theme.card, color: theme.text }}>
            ←
          </motion.button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-16">
          <div className="text-6xl mb-2">🎤</div>
          <h2 className="font-bubble text-3xl mb-6 text-center" style={{ color: theme.text }}>Sound Pop</h2>
          <InteractiveYaagvi reaction={yaagviReaction} placement="strip" className="max-w-sm" />
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => speak(`${avatarTheme.intro} Choose a sound adventure!`, { mood: 'instruct', voice: 'gb' })}
            className="mb-4 rounded-full border-2 px-5 py-2 font-bubble text-sm shadow-sm"
            style={{ background: theme.card, borderColor: `${theme.primary}55`, color: theme.text }}
          >
            🔊 Hear {companion === 'bumi' ? 'Bumi' : 'Yaagvi'}
          </motion.button>
          <div className="w-full max-w-sm space-y-4">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={startPop}
              className="w-full rounded-3xl p-5 text-left shadow-lg flex items-center gap-4"
              style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}
            >
              <span className="text-5xl">👂</span>
              <span>
                <span className="font-bubble text-2xl text-white block">Sound Pop</span>
                <span className="font-round text-sm text-white/80">Listen and find the word!</span>
              </span>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={startBlend}
              className="w-full rounded-3xl p-5 text-left shadow-lg flex items-center gap-4"
              style={{ background: 'linear-gradient(135deg, #10B981, #0D9488)' }}
            >
              <span className="text-5xl">🔗</span>
              <span>
                <span className="font-bubble text-2xl text-white block">Sound Buttons</span>
                <span className="font-round text-sm text-white/80">Tap the sounds, blend the word!</span>
              </span>
            </motion.button>
          </div>
        </div>
      </div>
    )
  }

  // ── Sound Buttons Blending screen ──
  if (mode === 'blend') {
    if (!blendWord) return null
    const allTapped = blendTapped >= blendWord.sounds.length
    return (
      <div className="min-h-screen flex flex-col" style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-safe pb-2">
          <motion.button aria-label="Back to adventure" whileTap={{ scale: 0.9 }} onClick={leave}
            className="w-10 h-10 rounded-full flex items-center justify-center shadow"
            style={{ background: theme.card, color: theme.text }}>
            ←
          </motion.button>
          <div className="text-center">
            <p className="font-round text-xs font-bold opacity-60" style={{ color: theme.text }}>
              Word {blendRound + 1}/{BLEND_ROUNDS}
            </p>
            <QuestionFreshness progress={progress} moduleId="phonics-blend" ids={blendSessionRef.current.map(item => item.word)} />
            <div className="flex gap-1 justify-center mt-1">
              {Array.from({ length: blendScore }).map((_, i) => (
                <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-sm">⭐</motion.span>
              ))}
            </div>
          </div>
          <div className="font-bubble text-2xl">🔗</div>
        </div>

        <div className="flex-1 overflow-y-auto scroll-ios pb-32">
          <div className="px-4">
            <InteractiveYaagvi reaction={yaagviReaction} placement="strip" />
          </div>
          {/* Instruction */}
          <motion.div
            key={`blend-card-${blendRound}`}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-4 mt-1 rounded-3xl p-5 text-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #10B981, #0D9488)' }}
          >
            <div className="flex items-center justify-center gap-2">
              <p className="font-round text-white text-sm font-bold">
                {blendPhase === 'tap' && (allTapped ? '🧲 Now squash the sounds together!' : '👆 Tap each sound button in order')}
                {blendPhase === 'blend' && '👂 Listen... what word do they make?'}
                {blendPhase === 'pick' && `🔍 Which picture is "${blendWord.word}"?`}
                {blendPhase === 'reveal' && `🎉 ${blendWord.word.toUpperCase()}! You blended it!`}
              </p>
              {blendPhase !== 'reveal' && (
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={speakBlendInstruction}
                  aria-label="Replay instruction"
                  className="bg-white/25 rounded-full px-2.5 py-1 text-white font-round text-xs shrink-0"
                >
                  🔊
                </motion.button>
              )}
            </div>

            {/* Sound buttons */}
            <motion.div
              layout
              data-testid="blend-sound-track"
              data-blend-phase={blendPhase}
              data-reduced-motion={reducedMotion ? 'true' : 'false'}
              className="mt-4 mb-2 flex items-center justify-center"
              animate={{ gap: blendPhase === 'tap' ? 12 : 1 }}
              transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 24 }}
            >
              {blendWord.sounds.map((key, i) => {
                const isTapped = i < blendTapped
                const isNext   = i === blendTapped && blendPhase === 'tap'
                return (
                  <BlendSoundTile
                    key={`${blendRound}-${i}`}
                    soundKey={key}
                    index={i}
                    phase={blendPhase}
                    isTapped={isTapped}
                    isNext={isNext}
                    reducedMotion={reducedMotion}
                    onTap={() => handleSoundTap(i)}
                  />
                )
              })}
            </motion.div>

            {/* Blend button */}
            {blendPhase === 'tap' && allTapped && (
              <motion.button
                data-testid="blend-sounds-button"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleBlend}
                className="relative mt-3 rounded-full px-8 py-3 font-bubble text-xl shadow-lg"
                style={{ background: 'white', color: '#0D9488' }}
              >
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border-4 border-[#ffe45b]"
                  animate={reducedMotion ? { opacity: .75 } : { scale: [1, 1.12, 1], opacity: [.9, .15, .9] }}
                  transition={reducedMotion ? { duration: 0 } : { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                />
                <span className="relative">🧲 Blend it!</span>
              </motion.button>
            )}
            {blendPhase === 'blend' && (
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="text-4xl mt-2"
              >👂</motion.div>
            )}
          </motion.div>

          {blendPhase === 'reveal' && blendWord.word === 'map' && (
            <MapWordReveal reducedMotion={reducedMotion} />
          )}

          {/* Picture options */}
          {(blendPhase === 'pick' || (blendPhase === 'reveal' && blendWord.word !== 'map')) && (
            <div className="grid grid-cols-3 gap-3 px-4 mt-5 max-w-sm mx-auto">
              {blendOptions.map(opt => {
                const isPicked  = blendPicked === opt.word
                const isCorrect = opt.word === blendWord.word
                const showWin   = blendPhase === 'reveal' && isCorrect
                return (
                  <motion.button
                    key={`${blendRound}-${opt.word}`}
                    data-blend-option={opt.word}
                    aria-label={`Picture ${opt.word}`}
                    initial={false}
                    animate={showWin ? { scale: [1, 1.25, 1.1] } : { scale: 1 }}
                    whileTap={{ scale: blendPhase === 'pick' ? 0.9 : 1 }}
                    onClick={() => handleBlendPick(opt)}
                    disabled={blendPhase !== 'pick' || blendPicked !== null}
                    className="min-w-0 min-h-32 rounded-3xl flex flex-col items-center justify-center gap-2 shadow-lg px-1 py-3"
                    style={{
                      background: showWin ? '#22C55E' : isPicked && !isCorrect ? '#EF4444' : theme.card,
                      border: `3px solid ${showWin ? '#16A34A' : isPicked && !isCorrect ? '#DC2626' : theme.secondary}`,
                      opacity: blendPhase === 'reveal' && !isCorrect ? 0.35 : 1,
                      transition: 'background 0.25s, opacity 0.25s',
                    }}
                  >
                    <BlendPicture word={opt.word} />
                    <span className="font-bubble text-base" style={{color:showWin?'white':theme.text}}>{opt.word}</span>
                    {isPicked && !isCorrect && <span className="text-xl mt-1">❌</span>}
                  </motion.button>
                )
              })}
            </div>
          )}
          {blendPhase === 'pick' && blendPicked !== null && blendPicked !== blendWord.word && <p role="status" className="px-4 py-3 text-center font-round font-bold" style={{color:theme.text}}>Try again. Listen to the word, then choose a picture.</p>}
        </div>

      </div>
    )
  }

  if (!question) return null

  const info = SOUND_BANK[question.targetKey]

  return (
    <div className="min-h-screen flex flex-col" style={{ background: `linear-gradient(160deg, ${theme.bg}, ${theme.card})` }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-safe pb-2">
        <motion.button aria-label="Back to adventure" whileTap={{ scale: 0.9 }} onClick={leave}
          className="w-10 h-10 rounded-full flex items-center justify-center shadow"
          style={{ background: theme.card, color: theme.text }}>
          ←
        </motion.button>
        <div className="text-center">
          <p className="font-round text-xs font-bold opacity-60" style={{ color: theme.text }}>
            Round {round}/{totalRounds}
          </p>
          <div className="flex gap-1 justify-center mt-1">
            {Array.from({ length: Math.min(score, 10) }).map((_, i) => (
              <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-sm">⭐</motion.span>
            ))}
          </div>
        </div>
        <div className="font-bubble text-2xl" style={{ color: theme.primary }}>🎤</div>
      </div>

      {/* Scrollable content — pb-32 ensures answer buttons clear the fixed avatar on all phones */}
      <div className="flex-1 overflow-y-auto scroll-ios pb-32">

      <div className="px-4">
        <InteractiveYaagvi reaction={yaagviReaction} placement="strip" />
      </div>

      {/* Sound instruction card */}
      <QuestionFreshness key={`${round}-${question.targetKey}-${question.targetWord}`} moduleId="phonics" ids={[`${question.targetKey}:${question.targetWord}`]} progress={progress}/>
      <motion.div
        key={question.targetKey + question.targetWord}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-1 rounded-3xl p-5 text-center shadow-lg"
        style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})` }}
      >
        {/* Clear learning objective */}
        <div className="bg-white/20 rounded-2xl px-3 py-1.5 mb-2 inline-block">
          <p className="font-round text-white text-xs font-bold">
            👂 Listen for this sound — which word has it?
          </p>
        </div>

        {/* The phoneme — tap to hear it */}
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={playPhonemeOnly}
          className="font-bubble text-6xl text-white tracking-widest my-1 cursor-pointer block w-full"
          aria-label={`Hear the sound ${getSoundDisplay(question.targetKey)}`}
        >
          {getSoundDisplay(question.targetKey).toUpperCase()}
        </motion.button>

        {/* Description + set label */}
        <p className="font-round text-white text-sm font-bold">{info.description}</p>
        <p className="font-round text-white/60 text-xs mt-0.5 flex items-center justify-center gap-2">
          <span>{info.set === 0 ? 'RWI Set 1' : `Set ${info.set}`} · {info.setLabel}</span>
          {soundSetLevel > 0 && (
            <span className="bg-white/30 rounded-full px-2 py-0.5 font-bubble text-white text-xs leading-none">
              Lv.{soundSetLevel + 1}
            </span>
          )}
        </p>

        {/* Hear it again */}
        <div className="flex items-center justify-center gap-3 mt-2">
          <span className="text-2xl">{info.emoji}</span>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={playInstruction}
            className="bg-white/20 rounded-full px-4 py-1.5 text-white font-round text-sm"
          >
            🔊 Hear it again
          </motion.button>
        </div>
      </motion.div>

      {/* Answer grid — 2×2, large tap targets */}
      <div className="grid grid-cols-2 gap-3 px-4 mt-4">
        {question.choices.map((word) => {
          const isSelected = selected === word
          const isCorrect  = word === question.targetWord
          let bg        = theme.card
          let border    = theme.secondary
          let textColor = theme.text

          if (isSelected && isCorrect)  { bg = '#22C55E'; border = '#16A34A'; textColor = 'white' }
          if (isSelected && !isCorrect) { bg = '#EF4444'; border = '#DC2626'; textColor = 'white' }
          if (!isSelected && selected !== null && isCorrect) { bg = '#22C55E'; border = '#16A34A'; textColor = 'white' }

          return (
            <motion.button
              key={word}
              data-sound-answer={word}
              data-correct-answer={isCorrect ? 'true' : 'false'}
              whileTap={{ scale: selected === null ? 0.92 : 1 }}
              onClick={() => handleChoice(word)}
              disabled={selected !== null}
              className="rounded-3xl flex flex-col items-center justify-center shadow-lg"
              style={{
                background: bg,
                border: `3px solid ${border}`,
                minHeight: 130,
                transition: 'background 0.25s, border-color 0.25s',
              }}
              animate={isSelected && isCorrect
                ? { scale: [1, 1.08, 1], rotate: [0, -2, 2, 0] }
                : isSelected && !isCorrect
                  ? { x: [0, -8, 8, -5, 5, 0], scale: 0.97 }
                  : { scale: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <span className="font-bubble text-3xl" style={{ color: textColor }}>{word}</span>
              {isSelected && isCorrect  && <span className="text-2xl mt-1">✅</span>}
              {isSelected && !isCorrect && <span className="text-2xl mt-1">❌</span>}
            </motion.button>
          )
        })}
      </div>

      {/* Streak badge */}
      {streak >= 2 && (
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="flex items-center justify-center gap-1 mt-2 mb-1"
        >
          <span className="text-xl">🔥</span>
          <span className="font-bubble text-lg" style={{ color: theme.primary }}>{streak} in a row!</span>
        </motion.div>
      )}

      </div>{/* end scrollable content */}

      {showHint && (
        <SkillHint
          hint={getHint('phonics', question?.targetKey)}
          onClose={retryAfterHint}
          onTryAgain={retryAfterHint}
        />
      )}
    </div>
  )
}
