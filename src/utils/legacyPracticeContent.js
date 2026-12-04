import { pickFreshQuestions } from './learningHistory.js'

export const SPELLING_WORDS = ['rocket', 'planet', 'castle', 'bridge', 'jungle', 'thunder', 'garden', 'window', 'pocket', 'rabbit', 'button', 'basket', 'silver', 'winter', 'summer', 'forest', 'sunset', 'ticket', 'picnic', 'magnet', 'velvet', 'insect', 'fabric', 'market', 'carpet', 'candle', 'puzzle', 'tunnel', 'ribbon', 'kitten', 'ladder', 'yellow', 'shadow', 'flower', 'gentle', 'shelter']

export const ARCADE_MATHS = Array.from({ length: 11 }, (_, i) => i + 2).flatMap(left =>
  Array.from({ length: 11 }, (_, i) => i + 2).flatMap(right => [
    { q: `${left} x ${right}`, a: left * right },
    { q: `${left * right} / ${left}`, a: right },
    { q: `${left * 3} + ${right}`, a: left * 3 + right },
    { q: `${left * 3 + right} - ${right}`, a: left * 3 },
  ])
).map(item => ({ ...item, wrong: [item.a + 1, item.a + 3, Math.max(0, item.a - 2)] }))

export function freshMathsPairs(history, seed) {
  const answers = new Set()
  return pickFreshQuestions(ARCADE_MATHS, { history, moduleId: 'games-maths', keyOf: item => item.q, seed })
    .filter(item => { if (answers.has(item.a)) return false; answers.add(item.a); return true })
    .slice(0, 6).map(item => [item.q, String(item.a)])
}

export function balloonVariants(waves) {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  return waves.flatMap(wave => {
    if (wave.id === 'letters-a') return [...letters].map((letter, index) => ({
      ...wave, id: `letter-${letter}`, prompt: `Pop only the balloons that show ${letter}.`, targetLabel: `${letter} balloons`,
      balloons: wave.balloons.map((balloon, i) => ({ ...balloon, text: balloon.correct ? letter : letters[(index + i + 1) % letters.length] })),
    }))
    if (wave.id === 'numbers-five') return Array.from({ length: 10 }, (_, index) => ({
      ...wave, id: `number-${index + 1}`, prompt: `Pop the balloons that show ${index + 1}.`, targetLabel: `number ${index + 1}`,
      balloons: wave.balloons.map((balloon, i) => ({ ...balloon, text: String(balloon.correct ? index + 1 : (index + i + 1) % 10 + 1) })),
    }))
    return [wave]
  })
}
