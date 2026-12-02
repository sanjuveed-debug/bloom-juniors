const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Number(n) || 0))
const smooth = n => { const x = clamp(n, 0, 1); return x * x * (3 - 2 * x) }
function envelope(t, duration) { return smooth(t / 260) * (1 - smooth((t - duration + 350) / 350)) }
export function getBumiGaze(x, y, rect) {
  const dx = x - (rect.left + rect.width / 2)
  const dy = y - (rect.top + rect.height * .55)
  if (Math.hypot(dx, dy) > Math.max(400, rect.width * 1.6)) return { x: 0, y: 0 }
  return { x: clamp(dx / Math.max(100, rect.width), -1, 1), y: clamp(dy / Math.max(100, rect.height), -1, 1) }
}
export function getBumiMotion(state, elapsed, { reduced = false, talking = false, autoIdle = null } = {}) {
  const t = Math.max(0, Number(elapsed) || 0)
  const duration = autoIdle > 0 ? Math.min(autoIdle, 2100) : 2100
  const e = reduced ? 1 : envelope(t, duration)
  const wave = state === 'wave' ? e : 0
  const think = ['think', 'read'].includes(state) ? e : 0
  const point = state === 'point' ? e : 0
  const joy = ['clap', 'dance', 'celebrate'].includes(state) ? e : 0
  // A happy side-to-side rock with both arms a little raised.
  const sway = state === 'sway' ? e : 0
  const rock = reduced ? 0 : Math.sin(t / 210) * sway
  // Curious look: brows and leaf lift, a small lean, both arms stay in view.
  const wonder = state === 'wonder' ? e : 0
  // Excited hops: crouch, spring up three times (each a little lower), squash on landing.
  const hop = state === 'hop' ? e : 0
  const arc = (start, length) => t > start && t < start + length ? Math.sin(Math.PI * (t - start) / length) : 0
  const bump = (at, width) => Math.max(0, 1 - Math.abs(t - at) / width)
  const air = reduced || !hop ? 0 : arc(380, 400) + .85 * arc(840, 380) + .55 * arc(1280, 340)
  const crouch = reduced || !hop ? 0 : Math.max(bump(330, 150), bump(810, 70), bump(1250, 70), bump(1650, 110))
  // Unevenly spaced blinks, smoothly closing and opening rather than frame swaps.
  const cycle = t % 13700
  const blink = reduced ? 1 : 1 - .96 * Math.max(...[3200, 7900, 8180, 12300].map(at => Math.max(0, 1 - Math.abs(cycle - at) / 115)))
  const breath = reduced ? 0 : Math.sin(t / 870) * .009 + Math.sin(t / 1730) * .003
  return {
    blink, scaleX: 1 - breath * .45, scaleY: 1 + breath,
    // Squash and stretch about the feet; 1 for every gesture except the hop.
    squashX: 1 + .06 * crouch - .03 * air, squashY: 1 - .08 * crouch + .04 * air,
    lean: (reduced ? 0 : Math.sin(t / 1200) * .7 + Math.sin(t / 170) * 1.5 * hop) - 4 * think - 3 * point - 2 * wave + 5 * rock - 3 * wonder,
    lift: reduced ? 0 : -18 * joy * Math.max(0, Math.sin((t - 250) / 240)) + (state === 'nod' ? Math.sin(t / 150) * 5 * e : 0) - 26 * air,
    leaf: (reduced ? 0 : Math.sin(t / 690) * 2.4 + Math.sin(t / 330) * .7) + wave * 3 - think * 6 - 5 * rock + 6 * wonder + 7 * crouch - 9 * air,
    leftArm: 128 * wave + (reduced ? 0 : Math.sin(t / 100) * 12 * wave + Math.sin(t / 980) * 2) + joy * 133 + 8 * point + 36 * sway + 12 * rock + 14 * wonder + 70 * hop + 30 * air,
    rightArm: 110 * think - 78 * point - 130 * joy - 36 * sway + 12 * rock - 14 * wonder - 70 * hop - 30 * air + (reduced ? 0 : Math.sin(t / 1100 + 1) * 2),
    rightArmScale: 1 - .38 * think,
    faceX: think * 2, faceY: -think * 2, brow: -think * 5 - joy * 3 - sway * 2 - wonder * 6 - hop * 5,
    mouth: clamp(joy + hop + wave * .18 + (!reduced && talking ? .35 + .3 * Math.sin(t / 85) : 0), 0, 1),
  }
}
