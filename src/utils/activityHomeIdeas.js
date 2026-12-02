const IDEAS = {
  phonics: 'What else starts with a sound you heard?',
  tricky: 'Can you find one of today’s words in a book?',
  math: 'Can you count the spoons as we set the table?',
  shapes: 'Which shapes can you find in this room?',
  logic: 'Draw a path for a toy together. How did you choose which way to go?',
  story: 'Retell one part of the story to a grown-up. What happened next?',
  colours: 'Find two things in the room that are the same colour. Show a grown-up.',
  numbers: 'Count three toys together. Move them around. How many are there now?',
  animals: 'Choose an animal together. How does it move? Can you show or describe it?',
  fruits: 'Draw a fruit together. What colours and shapes do you notice?',
  bodyparts: 'Point to your knees and elbows together. Which ones can bend?',
  alphabet: 'Find the first letter of your name in a book with a grown-up.',
  timestables: 'Arrange twelve small objects in equal rows. How many different rectangles can you make?',
  fractions: 'Fold a piece of paper into two equal parts. How can you check they are equal?',
  reading: 'Read a short passage together. Point to a sentence that helped you understand it.',
  spelling: 'Choose one practised word. Say it, cover it, write it, then check it together.',
  grammar: 'Say a sentence together. Change its verb and notice how the meaning changes.',
  wordproblems: 'Make up a sharing problem with toys. Show a grown-up how you would solve it.',
  worldmap: 'Find where you live on a map together. What place would you like to learn about?',
  exercise: 'Choose a comfortable stretch with a grown-up. How does your body feel before and after?',
  davinci: 'Make a drawing together using three different kinds of line.',
  shop: 'Set up a pretend shop with toys. Take turns choosing and counting the price.',
  piggybank: 'Draw a few pretend coins. How could you group them to help you count?',
  sacred: 'Ask a grown-up about a story or tradition that matters to your family.',
  spirituality: 'Ask a grown-up about a story or tradition that matters to your family.',
}

export function getActivityHomeIdea(moduleId) {
  return IDEAS[moduleId] || 'With a grown-up, draw one thing you explored. Tell them what you noticed or what changed.'
}
