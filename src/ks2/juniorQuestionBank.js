// Extra questions for the 7-9 (Super Kids) grammar, science and reading modules.
// The original questions stay in each module file; these are added to them.
// `level` follows juniorContent.js: 1 from the first play, 2 from the fourth, 3 from the seventh.
//
// Written 11 October 2026 from standard primary science and English content.
// Not yet reviewed by a teacher.

// ── Grammar ─────────────────────────────────────────────────────────────────
// `word` repeats the target so a slipped index is caught by the tests.
export const MORE_GRAMMAR = [
  // Level 1: noun, verb, adjective, adverb
  { level: 1, sentence: ['The', 'tiny', 'kitten', 'slept', 'on', 'a', 'soft', 'cushion'], target: 2, word: 'kitten', type: 'noun' },
  { level: 1, sentence: ['Our', 'noisy', 'neighbours', 'sang', 'loudly', 'last', 'night'], target: 3, word: 'sang', type: 'verb' },
  { level: 1, sentence: ['A', 'gigantic', 'wave', 'crashed', 'onto', 'the', 'beach'], target: 1, word: 'gigantic', type: 'adjective' },
  { level: 1, sentence: ['The', 'old', 'clock', 'ticked', 'slowly', 'in', 'the', 'hall'], target: 4, word: 'slowly', type: 'adverb' },
  { level: 1, sentence: ['Mia', 'carefully', 'carried', 'the', 'hot', 'soup'], target: 1, word: 'carefully', type: 'adverb' },
  { level: 1, sentence: ['The', 'hungry', 'caterpillar', 'munched', 'a', 'green', 'leaf'], target: 3, word: 'munched', type: 'verb' },
  { level: 1, sentence: ['Dad', 'baked', 'a', 'delicious', 'cake', 'for', 'the', 'party'], target: 3, word: 'delicious', type: 'adjective' },
  { level: 1, sentence: ['The', 'brave', 'firefighter', 'climbed', 'the', 'tall', 'ladder'], target: 2, word: 'firefighter', type: 'noun' },
  { level: 1, sentence: ['Snow', 'fell', 'silently', 'over', 'the', 'sleeping', 'town'], target: 2, word: 'silently', type: 'adverb' },
  { level: 1, sentence: ['The', 'children', 'built', 'a', 'huge', 'sandcastle'], target: 2, word: 'built', type: 'verb' },
  { level: 1, sentence: ['A', 'curious', 'monkey', 'grabbed', 'my', 'sandwich'], target: 1, word: 'curious', type: 'adjective' },
  { level: 1, sentence: ['The', 'library', 'closes', 'early', 'on', 'Fridays'], target: 1, word: 'library', type: 'noun' },
  { level: 1, sentence: ['The', 'racing', 'car', 'zoomed', 'past', 'the', 'crowd'], target: 3, word: 'zoomed', type: 'verb' },
  { level: 1, sentence: ['Grandma', 'told', 'us', 'a', 'funny', 'story'], target: 4, word: 'funny', type: 'adjective' },
  // Level 2: conjunction, pronoun, preposition
  { level: 2, sentence: ['I', 'wore', 'a', 'coat', 'because', 'it', 'was', 'cold'], target: 4, word: 'because', type: 'conjunction' },
  { level: 2, sentence: ['The', 'ball', 'rolled', 'behind', 'the', 'shed'], target: 3, word: 'behind', type: 'preposition' },
  { level: 2, sentence: ['Lena', 'waved', 'when', 'they', 'arrived'], target: 3, word: 'they', type: 'pronoun' },
  { level: 2, sentence: ['We', 'can', 'swim', 'or', 'we', 'can', 'cycle'], target: 3, word: 'or', type: 'conjunction' },
  { level: 2, sentence: ['The', 'plane', 'flew', 'above', 'the', 'clouds'], target: 3, word: 'above', type: 'preposition' },
  { level: 2, sentence: ['Give', 'the', 'book', 'to', 'him', 'please'], target: 4, word: 'him', type: 'pronoun' },
  { level: 2, sentence: ['He', 'smiled', 'although', 'he', 'was', 'nervous'], target: 2, word: 'although', type: 'conjunction' },
  { level: 2, sentence: ['The', 'keys', 'are', 'inside', 'the', 'drawer'], target: 3, word: 'inside', type: 'preposition' },
  { level: 2, sentence: ['Our', 'teacher', 'helped', 'us', 'with', 'the', 'puzzle'], target: 3, word: 'us', type: 'pronoun' },
  { level: 2, sentence: ['I', 'will', 'wait', 'until', 'the', 'rain', 'stops'], target: 3, word: 'until', type: 'conjunction' },
  { level: 2, sentence: ['A', 'bridge', 'goes', 'across', 'the', 'river'], target: 3, word: 'across', type: 'preposition' },
  { level: 2, sentence: ['The', 'dog', 'wagged', 'its', 'tail', 'when', 'it', 'saw', 'me'], target: 6, word: 'it', type: 'pronoun' },
  // Level 3: the same word doing a different job. The child has to read the sentence, not just know the word.
  { level: 3, sentence: ['We', 'watched', 'a', 'play', 'at', 'the', 'theatre'], target: 3, word: 'play', type: 'noun' },
  { level: 3, sentence: ['The', 'children', 'play', 'outside', 'after', 'lunch'], target: 2, word: 'play', type: 'verb' },
  { level: 3, sentence: ['Please', 'light', 'the', 'candle'], target: 1, word: 'light', type: 'verb' },
  { level: 3, sentence: ['The', 'box', 'was', 'light', 'and', 'easy', 'to', 'carry'], target: 3, word: 'light', type: 'adjective' },
  { level: 3, sentence: ['A', 'bright', 'light', 'shone', 'in', 'the', 'window'], target: 2, word: 'light', type: 'noun' },
  { level: 3, sentence: ['The', 'fast', 'runner', 'won', 'the', 'race'], target: 1, word: 'fast', type: 'adjective' },
  { level: 3, sentence: ['She', 'ran', 'fast', 'to', 'reach', 'the', 'gate'], target: 2, word: 'fast', type: 'adverb' },
  { level: 3, sentence: ['I', 'need', 'a', 'drink', 'of', 'water'], target: 3, word: 'drink', type: 'noun' },
  { level: 3, sentence: ['Birds', 'drink', 'from', 'the', 'pond'], target: 1, word: 'drink', type: 'verb' },
  { level: 3, sentence: ['He', 'worked', 'hard', 'on', 'his', 'model'], target: 2, word: 'hard', type: 'adverb' },
  { level: 3, sentence: ['The', 'ground', 'was', 'hard', 'after', 'the', 'frost'], target: 3, word: 'hard', type: 'adjective' },
  { level: 3, sentence: ['Can', 'you', 'park', 'the', 'car', 'here'], target: 2, word: 'park', type: 'verb' },
  { level: 3, sentence: ['We', 'had', 'a', 'picnic', 'in', 'the', 'park'], target: 6, word: 'park', type: 'noun' },
  { level: 3, sentence: ['The', 'early', 'bird', 'sang', 'at', 'dawn'], target: 1, word: 'early', type: 'adjective' },
  { level: 3, sentence: ['We', 'arrived', 'early', 'for', 'the', 'show'], target: 2, word: 'early', type: 'adverb' },
  { level: 3, sentence: ['Turn', 'left', 'after', 'the', 'shop'], target: 2, word: 'after', type: 'preposition' },
  { level: 3, sentence: ['We', 'ate', 'after', 'we', 'had', 'washed', 'our', 'hands'], target: 2, word: 'after', type: 'conjunction' },
]

// ── Science ─────────────────────────────────────────────────────────────────
// Level 1 names and recalls. Level 2 asks why or what happens next. Level 3
// asks the child to predict, explain evidence or plan a fair test.
// The right answer is always listed first here; the module shuffles the choices.
const sci = (level, q, ans, wrong, fact) => ({ level, q, opts: [ans, ...wrong], ans, fact })
export const MORE_SCIENCE = {
  'Plants 🌱': [
    sci(1, 'Which part of a plant takes in water from the soil?', 'The roots', ['The leaves', 'The petals'], 'Roots take in water and nutrients from the soil. They also hold the plant firmly in the ground.'),
    sci(1, 'Which part of a plant carries water up to the leaves?', 'The stem', ['The flower', 'The seed'], 'Water travels up through tiny tubes inside the stem to reach the leaves.'),
    sci(1, 'Where does a plant make most of its food?', 'In its leaves', ['In its roots', 'In its petals'], 'Leaves catch sunlight. The green colour in leaves helps the plant turn light, water and air into food.'),
    sci(2, 'A plant is kept in a dark cupboard for two weeks. What is most likely to happen?', 'It turns pale and weak', ['It grows greener and stronger', 'Nothing changes'], 'Without light a plant cannot make its own food, so it becomes pale and weak.'),
    sci(2, 'Why do many seeds have wings, fluff or hooks?', 'To travel away from the parent plant', ['To keep the seed warm', 'To make the seed taste better'], 'Seeds that land far from the parent plant do not have to share its light, water and space.'),
    sci(2, 'Why are bees important to many plants?', 'They carry pollen between flowers', ['They water the roots', 'They eat harmful leaves'], 'When pollen is carried from flower to flower, the plant can make seeds.'),
    sci(3, 'You want to find out whether plants need water. What should stay the same for both plants?', 'The light, the soil and the type of plant', ['Only the colour of the pot', 'Nothing. Change everything'], 'In a fair test you change one thing only. Here that is the water, so everything else stays the same.'),
    sci(3, 'Celery stands in blue water and its leaves slowly turn blue. What does this show?', 'Water travels up through the stem', ['Celery makes blue food', 'Leaves soak up colour from the air'], 'The dye shows the path the water takes, up the stem and into the leaves.'),
    sci(3, 'A tree loses all its leaves in winter. How does it stay alive?', 'It uses food it stored earlier', ['It stops needing food', 'It takes food from the soil instead'], 'Trees store food in their trunk and roots during the summer and live on it until new leaves grow.'),
  ],
  'Animals 🦁': [
    sci(1, 'What is a herbivore?', 'An animal that eats only plants', ['An animal that eats only meat', 'An animal that eats anything'], 'Herbivores eat only plants. Rabbits, cows and giraffes are herbivores.'),
    sci(1, 'Which of these animals is a mammal?', 'Dolphin', ['Shark', 'Penguin'], 'Dolphins breathe air and feed their young on milk, so they are mammals. A shark is a fish and a penguin is a bird.'),
    sci(1, 'What do we call an animal that is hunted and eaten by another animal?', 'Prey', ['Predator', 'Producer'], 'The hunter is the predator. The animal it catches is its prey.'),
    sci(2, 'In the food chain grass → rabbit → fox, what is the grass?', 'The producer', ['The predator', 'The prey of the fox'], 'Plants are producers because they make their own food. Every food chain starts with one.'),
    sci(2, 'Why do polar bears have thick fur and a layer of fat?', 'To keep warm in the cold', ['To help them float in the air', 'To hide from fish'], 'Fur and fat trap body heat. Features that help an animal live where it does are called adaptations.'),
    sci(2, 'A tadpole slowly changes into a frog. What is this change called?', 'Metamorphosis', ['Migration', 'Hibernation'], 'Metamorphosis is a big change in body shape as an animal grows. Butterflies do it too.'),
    sci(3, 'In grass → rabbit → fox, all the rabbits disappear. What is most likely to happen to the foxes?', 'They have less food, so there may be fewer foxes', ['They start eating grass', 'Nothing changes'], 'Living things in a food chain depend on each other. Losing one affects the others.'),
    sci(3, 'Why do some birds fly to warmer countries for the winter?', 'To find food and warmer weather', ['Because they forget the way home', 'To grow new feathers'], 'This journey is called migration. Many birds return to the same place every year.'),
    sci(3, 'A stick insect looks just like a twig. How does this help it?', 'Predators find it hard to see', ['It can run faster', 'It stays warmer'], 'Blending in with the surroundings is called camouflage.'),
  ],
  'Forces ⚡': [
    sci(1, 'What do we call a push or a pull?', 'A force', ['A material', 'A shadow'], 'Forces are pushes and pulls. They can make things start, stop, speed up, slow down or change shape.'),
    sci(1, 'On which surface would a toy car roll furthest?', 'A smooth wooden floor', ['Thick carpet', 'Rough sandpaper'], 'Smooth surfaces have less friction, so the car is slowed down less.'),
    sci(1, 'What happens when the north poles of two magnets are brought together?', 'They push apart', ['They pull together', 'Nothing happens'], 'Poles that are the same push apart. A north pole and a south pole pull together.'),
    sci(2, 'Why does a parachute fall slowly?', 'Air resistance pushes up against it', ['Gravity stops working', 'It is lighter than air'], 'The wide canopy catches a lot of air. Air resistance acts against gravity and slows the fall.'),
    sci(2, 'Why is it harder to walk through water than through air?', 'Water resistance pushes against you', ['Water has no gravity', 'Air is heavier than water'], 'Water pushes back on anything moving through it. Fish and boats are streamlined to reduce this.'),
    sci(2, 'Why do bicycle brakes slow the bike down?', 'Friction between the brake and the wheel', ['They make the bike heavier', 'They switch off gravity'], 'Brake pads rub against the wheel. That friction slows it down.'),
    sci(3, 'You drop a flat sheet of paper and the same paper scrunched into a ball. Which lands first, and why?', 'The ball, because it has less air resistance', ['The sheet, because it is bigger', 'They land together, because they weigh the same'], 'Both weigh the same, but the flat sheet catches more air, so it falls more slowly.'),
    sci(3, 'A lever lets you lift a heavy rock with a small push. What does the lever do?', 'It lets a small force have a bigger effect', ['It removes gravity', 'It makes the rock lighter'], 'Levers, pulleys and gears are simple machines. They let a smaller force do a bigger job.'),
    sci(3, 'An astronaut weighs less on the Moon than on Earth. Why?', "The Moon's gravity is weaker", ['There is no gravity on the Moon', 'The astronaut gets smaller'], 'The Moon does have gravity, but it is much weaker than Earth’s because the Moon is smaller.'),
  ],
  'Light 💡': [
    sci(1, 'Which of these is NOT a source of light?', 'A mirror', ['A candle flame', 'A torch'], 'A mirror only reflects light. A flame and a torch make their own.'),
    sci(1, 'What do we need in order to see things?', 'Light', ['Sound', 'Wind'], 'We see when light enters our eyes. In complete darkness we cannot see at all.'),
    sci(1, 'What do we call a material that lets no light through?', 'Opaque', ['Transparent', 'Translucent'], 'Opaque materials such as wood and metal block light, which is why they make shadows.'),
    sci(2, 'When is your shadow longest on a sunny day?', 'Early morning or late afternoon', ['At midday', 'It is always the same'], 'When the Sun is low in the sky, shadows are long. At midday the Sun is high and shadows are short.'),
    sci(2, 'You move a torch closer to a toy. What happens to the toy’s shadow on the wall?', 'It gets bigger', ['It gets smaller', 'It disappears'], 'The closer the light is to the object, the more light the object blocks, so the shadow grows.'),
    sci(2, 'How do we see the Moon at night?', 'It reflects light from the Sun', ['It makes its own light', 'It reflects light from the stars'], 'The Moon does not make light. We see sunlight bouncing off it.'),
    sci(3, 'Why should you never look straight at the Sun?', 'Its light is strong enough to damage your eyes', ['It will make you sneeze', 'It is too far away to see'], 'Sunlight is very powerful. Looking straight at the Sun can harm your eyes, even with sunglasses.'),
    sci(3, 'A pencil standing in a glass of water looks bent. Why?', 'Light changes direction as it passes between water and air', ['The water bends the pencil', 'The glass is cracked'], 'The pencil is straight. Light bends when it moves from water into air, and that changes what we see.'),
    sci(3, 'Light from a torch hits a mirror. What happens to it?', 'It bounces off in a new direction', ['It soaks into the mirror', 'It stops'], 'This is reflection. Smooth, shiny surfaces reflect light well.'),
  ],
  'Rocks 🪨': [
    sci(1, 'Which hard rock is often used for kitchen worktops and buildings?', 'Granite', ['Chalk', 'Clay'], 'Granite is very hard and does not wear away easily, so it lasts a long time.'),
    sci(1, 'What is soil mostly made from?', 'Tiny pieces of rock and rotted plants and animals', ['Melted metal', 'Dried sea water'], 'Soil is a mixture of broken-down rock and the remains of living things, with air and water in the gaps.'),
    sci(1, 'Which soft rock can be used to write on a board?', 'Chalk', ['Granite', 'Marble'], 'Chalk is soft and crumbly, so it rubs off easily and leaves a mark.'),
    sci(2, 'Sandstone often has layers. Why?', 'It formed from layers of sand pressed together over time', ['Rivers painted it', 'It cooled quickly from lava'], 'Sandstone is a sedimentary rock. Layers of sand built up and were slowly squeezed into rock.'),
    sci(2, 'Why are fossils usually found in sedimentary rock?', 'Remains were buried in mud or sand that slowly turned to rock', ['Animals liked to live inside rocks', 'Volcanoes put them there'], 'When a dead plant or animal is quickly covered by mud or sand, its shape can be kept as the layers harden.'),
    sci(2, 'Rain soaks into sandstone but runs off granite. What does that tell you about sandstone?', 'It has tiny gaps that let water through', ['It is made of metal', 'It is harder than granite'], 'Rock that lets water through is called permeable. Granite is not.'),
    sci(3, 'Marble is a metamorphic rock. How was it formed?', 'Limestone was changed by great heat and pressure', ['Sand was washed onto a beach', 'Lava cooled in the sea'], 'Metamorphic means changed. Deep underground, heat and pressure turn one rock into another.'),
    sci(3, 'A scientist finds a fossil sea shell on top of a mountain. What is the best explanation?', 'The rock formed under the sea long ago and was pushed up', ['A bird dropped the shell there last year', 'Shells grow on mountains'], 'Over millions of years, movements in the Earth can lift rock that formed on the sea floor into mountains.'),
    sci(3, 'You scratch three rocks with a nail to compare them. What are you finding out?', 'How hard each rock is', ['How old each rock is', 'How heavy each rock is'], 'A soft rock is scratched easily. A hard rock is not. Scratching is a simple test of hardness.'),
  ],
}

// ── Reading ─────────────────────────────────────────────────────────────────
// Six more passages, and one deeper question for every passage (old and new)
// that is added from the fourth play, so reading a passage again asks more.
const lit = (q, ans, wrong) => ({ type: 'literal', q, opts: [ans, ...wrong], ans })
const inf = (q, ans, wrong) => ({ type: 'inference', q, opts: [ans, ...wrong], ans })
const voc = (q, ans, wrong) => ({ type: 'vocabulary', q, opts: [ans, ...wrong], ans })
const deep = (q, ans, wrong) => ({ type: 'deep', q, opts: [ans, ...wrong], ans })

export const MORE_PASSAGES = [
  {
    id: 'lighthouse', level: 'Year 3', title: 'The Lighthouse Keeper’s Cat',
    text: 'Pip was a small grey cat who lived in a lighthouse at the edge of the sea. Every evening, old Mr Hale climbed the one hundred and twenty steps to light the great lamp, and every evening Pip climbed behind him.\n\nOne stormy night Mr Hale slipped on the wet stairs and hurt his ankle. He could not climb any higher. Out at sea, a fishing boat was creeping towards the rocks, and the lamp was still dark.\n\nPip looked at Mr Hale. Then she ran up the stairs, jumped onto the shelf and pushed the big brass switch with both front paws. Light swept across the waves. The fishing boat turned away just in time.\n\nIn the morning the fishermen brought a basket of fresh fish to the lighthouse. Mr Hale laughed and said, "This is not for me. It is for the keeper."',
    questions: [
      lit('How many steps led up to the lamp?', 'One hundred and twenty', ['Twenty', 'Two hundred']),
      lit('Why could Mr Hale not light the lamp?', 'He hurt his ankle on the stairs', ['He fell asleep', 'The switch was broken']),
      inf('Why did the fishing boat turn away?', 'The crew saw the light and knew the rocks were near', ['The storm stopped', 'Mr Hale shouted to them']),
      voc('What does "creeping" tell you about how the boat was moving?', 'Slowly', ['Very fast', 'Backwards']),
    ],
    deep: deep('Who does Mr Hale mean by "the keeper" at the end?', 'Pip the cat', ['Himself', 'The fishermen']),
  },
  {
    id: 'bees', level: 'Year 3', title: 'The Honeybee’s Dance',
    text: 'When a honeybee finds a patch of flowers full of nectar, she does not keep it a secret. She flies back to the hive and tells the other bees where to go. But bees cannot talk, so how does she do it?\n\nShe dances. Inside the dark hive she runs in a straight line, waggling her body from side to side, then circles back and does it again. Scientists call this the waggle dance.\n\nThe dance is a map. The direction of the straight run shows the other bees which way to fly compared with the Sun. The length of the waggle shows how far away the flowers are: a longer waggle means a longer journey.\n\nThe other bees crowd around and follow her movements. Then they fly out and find the very same flowers, even though they have never been there before.',
    questions: [
      lit('What does a honeybee do when she finds flowers full of nectar?', 'She tells the other bees', ['She hides them', 'She moves the hive']),
      lit('What does a longer waggle mean?', 'The flowers are further away', ['The flowers are bigger', 'There is danger nearby']),
      inf('Why is the dance described as "a map"?', 'It shows the other bees where to fly', ['It is drawn on paper', 'Bees use it to find the hive']),
      voc('What does "waggling" mean?', 'Moving quickly from side to side', ['Flying very high', 'Standing completely still']),
    ],
    deep: deep('Why is dancing a good way for bees to share news inside the hive?', 'They cannot talk, and a movement can be followed in the dark', ['Dancing keeps them warm', 'It scares away other insects']),
  },
  {
    id: 'stars', level: 'Year 4', title: 'The Girl Who Counted Stars',
    text: 'Every night, when the desert camp grew quiet, Salma lay on the warm sand and counted stars. She had reached four thousand and twelve when her grandfather sat down beside her.\n\n"You will never finish," he said gently. "There are more stars than grains of sand under your back."\n\nSalma frowned. "Then why did you teach me their names?"\n\nHe pointed to a bright star low in the north. "Because long ago, travellers crossed this desert with no roads and no maps. That star stayed in its place while the others wheeled around it. If they kept it on one side, they knew which way was home."\n\nSalma looked at the star for a long time. She stopped counting. Instead, she began to learn the sky the way other children learn the streets of a town, until she could have found her way home in the dark.',
    questions: [
      lit('What number had Salma reached?', 'Four thousand and twelve', ['Four hundred and twelve', 'Twelve thousand']),
      lit('How did travellers use the star in the north?', 'To know which way was home', ['To tell the time', 'To find water']),
      inf('Why did Salma stop counting?', 'She saw that knowing the stars mattered more than counting them', ['She was too tired', 'Her grandfather told her off']),
      voc('What does "wheeled" mean in this story?', 'Turned in a circle', ['Rolled along the ground', 'Fell from the sky']),
    ],
    deep: deep('What does the last sentence compare learning the sky to?', 'Learning the streets of a town', ['Learning to count', 'Learning to ride a camel']),
  },
  {
    id: 'falcon', level: 'Year 4', title: 'The Fastest Hunter in the Sky',
    text: 'The peregrine falcon is the fastest animal on Earth. When it spots a bird far below, it folds its wings and drops in a steep dive called a stoop. In a stoop, a peregrine can travel at more than 300 kilometres per hour, as fast as a racing car.\n\nSuch speed could be dangerous for the falcon itself. Air rushing into its nostrils could harm its lungs, so small bony cones inside the nostrils slow the air down. A clear third eyelid sweeps across each eye to keep it clean and wet.\n\nPeople have trained falcons to hunt for thousands of years. In the United Arab Emirates, falconry is an important tradition, once used by desert families to catch food. Today falcons are so valued there that they have their own hospitals, and a falcon can even travel on an aeroplane with its own passport.',
    questions: [
      lit('What is a peregrine falcon’s steep dive called?', 'A stoop', ['A swoop', 'A glide']),
      lit('What protects the falcon’s lungs during a dive?', 'Small bony cones in its nostrils', ['Thick feathers on its chest', 'Closing its beak']),
      inf('Why is a clear third eyelid useful in a dive?', 'It protects the eye while the falcon can still see', ['It lets the falcon sleep while flying', 'It makes the falcon look frightening']),
      voc('What does "tradition" mean?', 'Something people have done for a very long time', ['A type of bird', 'A new invention']),
    ],
    deep: deep('What do the hospitals and passports tell you about falcons in the UAE?', 'People value them and care for them greatly', ['Falcons are often ill', 'Falcons are dangerous']),
  },
  {
    id: 'salt', level: 'Year 5', title: 'Why Is the Sea Salty?',
    text: 'Rain is fresh water, and rivers are fresh water, yet every river on Earth runs into a salty sea. Where does the salt come from?\n\nThe answer begins on land. As rain falls, it slowly wears away tiny amounts of rock. Rocks contain minerals, including the ones that make salt, and these dissolve in the water. Streams carry them into rivers, and rivers carry them to the sea. There is so little in each litre that river water does not taste salty at all.\n\nThe sea, however, has nowhere to send its water except up. When the Sun warms the surface, water evaporates into the air and later falls again as rain. But the minerals cannot evaporate. They are left behind.\n\nThis has been happening for many millions of years. Drop by drop, the rivers have delivered salt, and the sea has kept it.',
    questions: [
      lit('Where does the salt in the sea begin?', 'In rocks on land', ['In the clouds', 'In fish']),
      lit('What happens to the minerals when sea water evaporates?', 'They are left behind', ['They rise into the air', 'They turn into rain']),
      inf('Why does river water not taste salty?', 'Each litre carries only a tiny amount of minerals', ['Rivers have no minerals at all', 'Fish drink the salt']),
      voc('What does "dissolve" mean in this passage?', 'Mix into the water so it can no longer be seen', ['Sink to the bottom', 'Freeze solid']),
    ],
    deep: deep('Which sentence best sums up the passage?', 'Rivers keep bringing salt and the sea cannot lose it', ['The sea is salty because of fish', 'Rain is saltier than rivers']),
  },
  {
    id: 'bridge', level: 'Year 5', title: 'How a Bridge Stays Up',
    text: 'A bridge looks still, but it is always at work. Every car that crosses pushes down on it, and the bridge must send that push safely into the ground.\n\nThe oldest design is the beam bridge: a flat plank resting on two supports. It is simple, but if the gap is wide the beam sags in the middle, so beam bridges are usually short.\n\nAn arch bridge solves this with a curve. The weight on top squeezes the stones of the arch together and travels down the curve to the banks on each side. Roman builders used arches so well that some of their bridges still stand after two thousand years.\n\nFor the widest gaps, engineers hang the road from cables. In a suspension bridge, huge cables pass over tall towers and are fixed firmly at each end. The road hangs from them like a shelf on strings, and the towers carry the weight down to the ground.',
    questions: [
      lit('Why are beam bridges usually short?', 'A long beam sags in the middle', ['They cost too much', 'They are made of stone']),
      lit('In a suspension bridge, what carries the weight down to the ground?', 'The towers', ['The cars', 'The river']),
      inf('Why have some Roman bridges lasted two thousand years?', 'The arch shape carries weight very well', ['Nobody has used them', 'They were rebuilt every year']),
      voc('What does "sags" mean?', 'Bends downwards in the middle', ['Breaks in half', 'Rises up']),
    ],
    deep: deep('Why does the writer say a bridge "is always at work"?', 'It is always passing weight safely into the ground', ['People repair it every day', 'It moves from place to place']),
  },
]

// One deeper question for each of the three original passages, keyed by passage id.
export const DEEP_QUESTIONS = {
  fox: deep('Which word best describes the fox?', 'Cunning', ['Generous', 'Shy']),
  space: deep('Why does the writer mention the isolation, the danger and the distance near the end?', 'To show how big the moment felt in spite of the risks', ['To show that Priya wanted to go home', 'To explain how rockets work']),
  volcano: deep('What is the main purpose of this passage?', 'To explain how a volcano works', ['To tell a story about a scientist', 'To persuade people to visit volcanoes']),
}
