import confetti from 'canvas-confetti'

// One shared canvas; every activity honours the device's reduced-motion setting.
const celebrate = confetti.create(undefined, { resize: true, disableForReducedMotion: true })
celebrate.shapeFromPath = confetti.shapeFromPath
celebrate.shapeFromText = confetti.shapeFromText
export default celebrate
