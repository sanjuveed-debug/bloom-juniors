export const NEXT_MISSION_TITLES = {
  bridge: ['The patterned crossing', 'Measure the moon bridge', 'The runaway delivery cart'],
  garden: ['The seed-window experiment', 'Visitors to the flowers', 'The garden recycling team'],
  rescue: ['The jingling backpack', 'The paint-print mystery', 'The stranded paper boat'],
  words: ['A postcard from Pip', 'The weather reporters', 'An invitation for everyone'],
  sharing: ['The leftover pear', 'Two picnic stops', 'The fair-swap stall'],
  night: ['The mirror message', 'Where did daytime go?', 'The visible night walk'],
}

const MYSTERIES = [
  {
    picture: '🔔',
    text: [
      'Pip hears a jingle. His bell is missing. Bumi lifts a backpack. It jingles! The bell is inside.',
      'Pip cannot find his little bell. Bumi shakes an empty basket: silence. When he lifts a backpack, something jingles. Inside a side pocket, Pip finds the bell.',
      'Pip searched for a bell used in the puppet show. An empty basket made no sound. Lifting a backpack produced a familiar jingle. Pip checked its side pocket and found the bell beneath a folded cloth.',
    ],
    questions: [
      ['What was missing?', ['A bell', 'A spoon', 'A shoe'], 'A bell', 'Pip was looking for the puppet-show bell.', 'Listen to the beginning.'],
      ['Which clue helped?', ['The backpack jingled', 'The basket was empty', 'The cloth was folded'], 'The backpack jingled', 'The sound matched the missing bell.', 'Which clue sounded like a bell?'],
      ['Where should Pip look first?', ['The jingling backpack', 'An unrelated tree', 'Under every stone'], 'The jingling backpack', 'A matching clue gives Pip a useful place to investigate.', 'Follow the sound that matches the missing object.'],
    ],
  },
  {
    picture: '🎨',
    text: [
      'Bumi spills blue paint. Pip steps in it with his boots. Blue boot prints lead to Pip. The puppy has clean paws.',
      'Blue paint drips onto a mat. Pip walks across it in boots. Boot-shaped blue prints lead to his chair. The puppy has clean paws and stays on a dry rug.',
      'After a blue paint spill, a trail of boot-shaped marks crossed the floor. Pip had blue paint on his boot soles. A puppy on a separate rug had clean paws. Bumi compared the shape and colour before deciding what happened.',
    ],
    questions: [
      ['What colour are the prints?', ['Blue', 'Yellow', 'Red'], 'Blue', 'The spilled paint and the prints are both blue.', 'Remember the paint colour.'],
      ['Who probably made the boot prints?', ['Pip in his boots', 'The clean-pawed puppy', 'A flying butterfly'], 'Pip in his boots', 'The print shape and paint on Pip’s boots are matching evidence.', 'Whose footwear matches the marks?'],
      ['How can Bumi help now?', ['Help clean the spill with a grown-up', 'Blame the puppy without checking', 'Leave a slippery floor'], 'Help clean the spill with a grown-up', 'Checking evidence and cleaning safely helps everyone.', 'What would make the floor safe again?'],
    ],
  },
  {
    picture: '⛵',
    text: [
      'Pip puts a paper boat in a shallow tray. A leaf blocks it. Bumi lifts the leaf. The boat moves again.',
      'Pip’s paper boat stops in a shallow water tray. A leaf is touching its front. Bumi lifts only the leaf, keeping the tray still. The boat moves forward again.',
      'A paper boat stopped in a shallow experiment tray when its bow touched a leaf. Bumi removed the leaf without tilting the tray or pushing the boat. The boat began moving again, supporting the idea that the leaf had blocked it.',
    ],
    questions: [
      ['What touched the front of the boat?', ['A leaf', 'A cloud', 'A star'], 'A leaf', 'The boat stopped beside the leaf.', 'What was in the boat’s path?'],
      ['What did Bumi change?', ['He removed the leaf', 'He tilted the tray', 'He pushed the boat'], 'He removed the leaf', 'The story says Bumi changed only the leaf.', 'Which action actually happened?'],
      ['What happened after the leaf moved?', ['The boat moved again', 'The boat became a bird', 'The tray disappeared'], 'The boat moved again', 'That observation supports the idea that the leaf was blocking it.', 'Compare the boat before and after.'],
    ],
  },
]

export function getMissionExpansion(age, theme, index, level, { choose, count, order, word }) {
  const tiny=age==='toddler',junior=age==='junior',ageIndex=tiny?0:junior?2:1
  const n=(tiny?2:junior?6:4)+index+level-1
  let intro,home,picture,rounds
  if(theme==='rescue') {
    const story=MYSTERIES[index]
    intro=story.text[ageIndex];picture=story.picture
    rounds=story.questions.map((args,i)=>choose(junior&&i===1?`Use the story’s evidence. ${args[0]}`:args[0],...args.slice(1)))
    home='Tell the mystery to someone at home. Change one clue and explain how that would change your answer.'
  } else if(theme==='bridge'&&index===0) {
    picture='🟧';intro='The crossing has coloured markers. Pip needs the pattern to continue so everyone can follow it.'
    const pattern=tiny?'Orange, blue, orange, blue':junior?'2, 4, 7, 11':'Orange, orange, blue, orange, orange'
    const answer=junior?'16':tiny?'Orange':'Blue'
    rounds=[choose(`What comes next: ${pattern}?`,junior?['16','12','15']:['Orange','Blue','Green'],answer,junior?'The gaps grow: add 2, then 3, then 4, then 5. Eleven plus five is sixteen.':'Repeat the same colour group in the same order.','Look at the whole pattern before choosing.'),count(`The crossing has ${n+2} spaces. ${n} already have markers. How many are empty?`,2,'🟧',`${n} filled spaces and two empty spaces make ${n+2}.`),choose('How can Pip check the finished pattern?',['Compare each repeated group','Only check the last colour','Cover the markers'],'Compare each repeated group','Checking each group helps find a marker that breaks the rule.','Check the same rule all the way across.')]
    home='Make a colour or number pattern with safe objects. Invite someone to explain your rule.'
  } else if(theme==='bridge'&&index===1) {
    picture='📏';intro='The moon bridge needs measuring. Bumi uses equal-sized blocks as measuring units.'
    rounds=[count(`The bridge is ${n} blocks long. Place one marker for each measuring block.`,n,'🧱',`${n} equal blocks measure ${n} block-lengths.`),choose('Which measurement can Bumi compare fairly?',['Equal blocks with no gaps','Different blocks with big gaps','A guess from far away'],'Equal blocks with no gaps','Equal units placed end to end make the comparison useful.','Keep the unit the same.'),choose(`One path measures ${n} blocks. Another measures ${n+2}. Which is shorter?`,[`${n} blocks`,`${n+2} blocks`,'They are equal'],`${n} blocks`,'With the same units, the smaller measurement is the shorter path.','Both paths were measured with the same blocks.')]
    home='Measure a book with equal blocks or paper strips. Keep the units equal and leave no gaps.'
  } else if(theme==='bridge') {
    picture='🛒';intro='A toy delivery cart rolls down a low ramp. On the smooth mat it travels farther than on the rough mat.'
    rounds=[choose('Which mat slowed this cart more?',['The rough mat','The smooth mat','Both were identical'],'The rough mat','In Bumi’s test the cart stopped sooner on the rough mat.','Use what happened in this test.'),order('Put a fair ramp test in order.',['Use the same low ramp','Release the same cart without pushing','Measure where it stops'],'Keeping the ramp, cart and release alike helps compare the mat surfaces.'),count(`The cart carried ${n} parcels. Pip takes two. How many stay on the cart?`,n-2,'📦',`${n} minus two leaves ${n-2}.`)]
    home='With a grown-up, roll a toy down a low ramp onto two surfaces. Keep the cart and release point the same.'
  } else if(theme==='garden'&&index===0) {
    picture='🌱';intro='Two bean seeds rest on paper towels. One towel is damp, one is dry. Both are kept warm, not hot.'
    rounds=[choose('Which setup gives a seed water?',['The damp towel','The dry towel','An empty closed box'],'The damp towel','A seed can begin germinating when it has suitable water, warmth and air. It does not have to start in soil.','Which towel contains some water?'),choose('What should stay the same to compare water fairly?',['Seed type and place','Everything must be different','Only the label colour'],'Seed type and place','Change the water condition while keeping other conditions similar.','Change one thing at a time.'),count(`Bumi checks ${n} seeds. Two have shoots. How many have no shoot yet?`,n-2,'🫘',`${n} seeds minus two sprouted seeds leaves ${n-2} without shoots yet.`)]
    home='Ask a grown-up to help observe a bean on a damp towel. Keep it damp, not flooded, and wash hands afterwards.'
  } else if(theme==='garden'&&index===1) {
    picture='🐝';intro='A bee visits a flower, then another. Tiny grains of pollen can travel on its body between flowers.'
    rounds=[choose('What can the bee carry between flowers?',['Pollen','Large stones','Plastic bottles'],'Pollen','Pollen can stick to a visiting bee and move between flowers.','Think about the tiny grains.'),count(`There are ${n} flowers. Two close for the evening. How many remain open?`,n-2,'🌸',`${n} minus two leaves ${n-2} open flowers.`),choose('How should we watch a bee safely?',['Give it space and watch quietly','Grab it','Block its path'],'Give it space and watch quietly','Watching from a respectful distance lets the bee continue its visit.','Enjoy observing without touching.')]
    home='Watch flower visitors with a grown-up from a safe distance. Count visits without disturbing the animals.'
  } else if(theme==='garden') {
    picture='🍂';intro='Bumi sorts garden leftovers. Plant scraps can break down in a suitable compost pile; plastic does not belong there.'
    rounds=[choose('Which belongs in a grown-up’s plant-scrap compost?',['Vegetable peel','Plastic wrapper','Glass marble'],'Vegetable peel','Suitable plant scraps can be broken down by living things in compost.','Look for a plant leftover.'),order('Plan the tidy-up.',['Ask which scraps are suitable','Sort scraps from litter','Wash hands afterwards'],'A grown-up can check the materials and help everyone clean up safely.'),count(`Bumi collected ${n} dry leaves and two more. How many leaves now?`,n+2,'🍂',`${n} plus two makes ${n+2}.`)]
    home='Ask a grown-up how your home sorts food scraps and litter. Follow your local collection rules.'
  } else if(theme==='words') {
    const targets=tiny?['fox','sun','bus']:junior?['message','forecast','festival']:['frog','cloud','drum']
    const target=targets[index]
    picture=['💌','☁️','🎉'][index]
    intro=['Pip sends a postcard about a woodland visit. One word is missing from its message.','Bumi is reporting the weather he can observe outside. Help make his report clear.','The friends are inviting everyone to a small celebration. The invitation needs useful information.'][index]
    const questions=[
      choose('Which sentence clearly tells us who did what?',['Pip sent the card.','Card sent the Pip.','The sent Pip card.'],'Pip sent the card.','The words tell the reader that Pip sent the card.','Read each sentence aloud.'),
      choose('Which report describes something we can observe?',['I can see grey clouds.','It will never rain again.','The sky is made of paper.'],'I can see grey clouds.','Clouds are an observation. A forecast is a prediction and can be uncertain.','Choose what someone can check by looking.'),
      choose('What information helps a friend attend?',['The place and time','Only a pretty border','No readable words'],'The place and time','A friend needs to know where and when to come.','Think about finding the celebration.'),
    ]
    rounds=[word(target,'Build the missing word.',picture),questions[index],choose('How can Bumi check the message?',['Read it back to check the meaning','Hide the words','Send it without looking'],'Read it back to check the meaning','Reading back helps us notice a missing or unclear part.','Does the message tell the reader what they need?')]
    home=`Use ${target} in a message or drawing together. Read your message back to check that it makes sense.`
  } else if(theme==='sharing') {
    picture=['🍐','🥪','🔄'][index]
    const friends=tiny?2:junior?4:3,each=tiny?1:level,total=friends*each
    if(index===0){intro='The friends share pears equally. One pear remains after everyone gets the same amount.';rounds=[count(`${friends} friends each get ${each} pear${each===1?'':'s'}. How many pears were shared?`,total,'🍐',`${friends} equal groups of ${each} contain ${total} pears.`),count(`There were ${total+1} pears. ${total} were shared. How many remain?`,1,'🍐','One pear is left after those equal shares.'),choose('How could the friends deal fairly with the last pear?',['Ask a grown-up to cut equal pieces','Give it secretly to one friend','Pretend it is not there'],'Ask a grown-up to cut equal pieces','Equal pieces let each friend receive the same extra amount.','Can the last pear be divided safely?')]}
    else if(index===1){intro='Bumi plans two picnic stops. The same friends need the same amount at each stop.';rounds=[count(`Each stop needs ${each} sandwich${each===1?'':'es'}. Pack for two stops.`,each*2,'🥪',`Two groups of ${each} make ${each*2}.`),count(`Bumi packs ${n} cups. Two fall out of the bag. How many remain?`,n-2,'🥤',`${n} minus two is ${n-2}.`),choose('How can Bumi avoid forgetting the second stop?',['Make and check a list for both stops','Count only the first stop','Guess after leaving'],'Make and check a list for both stops','Planning both groups makes the total easier to check.','Remember that the journey has two stops.')]}
    else{intro='At the fair-swap stall, Pip gives Bumi two counters and receives two counters of another colour.';rounds=[choose('Did the number of Pip’s counters change?',['No, two went out and two came in','Yes, colour always adds one','All counters disappeared'],'No, two went out and two came in','An equal-number swap changes the colour, not the amount.','Compare how many went out and came in.'),count(`Pip has ${n} counters after the swap and gets one more. How many now?`,n+1,'🔵',`${n} plus one makes ${n+1}.`),choose('What makes a swap fair?',['Both people understand and agree','One person takes without asking','Hide what is being swapped'],'Both people understand and agree','A fair swap includes clear information and agreement.','Check with the other person before swapping.')]}
    home='Use safe counters to model the sharing or swapping. Explain what changed and what stayed the same.'
  } else if(index===0) {
    picture='🪞';intro='Bumi’s torch beam meets a mirror. The mirror can reflect the light towards a paper screen.'
    rounds=[choose('Does the mirror make its own light?',['No, it reflects the torch’s light','Yes, even without any light','It makes sunlight at night'],'No, it reflects the torch’s light','A mirror reflects light from another source.','Where did the beam start?'),choose('What should we keep away from the beam?',['People’s and animals’ eyes','The paper screen','The table'],'People’s and animals’ eyes','Keep reflected beams away from eyes and never use the Sun for this activity.','Protect everyone’s eyes.'),order('Plan the mirror message safely.',['Ask a grown-up to help','Aim a small torch at a mirror away from eyes','Look for reflected light on paper'],'A paper screen lets us observe reflected light safely.')]
    home='With a grown-up, observe a small torch reflected onto paper. Never use sunlight or aim light at eyes.'
  } else if(index===1) {
    picture='🌍';intro='Bumi uses a ball for Earth and a lamp for the Sun. One side of the ball is lit while the other faces away.'
    rounds=[choose('Which side models daytime?',['The side facing the lamp','The side facing away','The inside of the ball'],'The side facing the lamp','The side facing the light source receives light, modelling daytime.','Which side receives the lamp’s light?'),choose(junior?'What mainly produces Earth’s daily cycle of day and night?':'What change makes the marked place turn from day to night?',['Earth turns on its axis','The Sun switches off','Earth stops moving'],'Earth turns on its axis','As Earth rotates, places face towards and then away from the Sun.','Turn the ball while keeping the lamp in place.'),order('Try the model.',['Mark one place on a ball','Face that place towards the lamp','Turn it away from the lamp'],'Following the same marked place shows the change from lit to unlit.')]
    home='With a grown-up, use a ball and lamp to model day and night. Follow one marked place as the ball turns.'
  } else {
    picture='🦺';intro='The friends prepare for a night walk with a grown-up. Reflective patches can send some torch light back towards its source.'
    rounds=[choose('When does a reflective patch help us see it?',['When light shines on it','It glows without any light','Only when it is hidden'],'When light shines on it','Reflective material returns some incoming light. It is not the same as a lamp.','A reflective patch needs incoming light.'),count(`Bumi checks ${n} reflective patches and adds two. How many patches?`,n+2,'✨',`${n} plus two makes ${n+2}.`),choose('What is the sensible walking plan?',['Stay with a grown-up on a safe route','Go alone into the road','Assume a patch makes every place safe'],'Stay with a grown-up on a safe route','Visibility helps, but a safe route and grown-up guidance still matter.','Use more than one way to stay safe.')]
    home='Ask a grown-up to show a reflective item under a torch. Compare it with an ordinary material in the same setup.'
  }
  return {intro,home,picture,rounds}
}
