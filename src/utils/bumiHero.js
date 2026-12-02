// Timing for Bumi on the public homepage: a hello on arrival, then an
// occasional small gesture with a calm pause in between.
export const HERO_GESTURES = ['wave', 'wonder', 'hop', 'sway', 'nod']
// Gestures during which Bumi's eyes go to the question written above, and for how long.
export const HERO_GLANCE_GESTURES = ['wonder', 'hop']
export const HERO_GLANCE_MS = 1700
export const HERO_FIRST_DELAY = 900
export const HERO_GESTURE_GAP = 7000
export const HERO_TAP_GESTURE = 'celebrate'

// The welcome moment: Bumi fills the screen and says hello before the page shows.
export const WELCOME_SESSION_KEY = 'bloom_welcome_seen'
export const WELCOME_LINES = ['Hello! I’m Bumi.', 'Welcome to Bloom Juniors.', 'Let’s discover something today.']
export const WELCOME_MS = 3600
export const WELCOME_LEAVE_MS = 350

// Shown once per browser session, never under reduced motion or when a link
// points into the page (for example "← Adventures" returning to #adventures).
// ?welcome=1 forces it for review; ?welcome=0 suppresses it.
export function shouldShowWelcome({ reduced = false, hash = '', search = '', seen = false } = {}) {
  const forced = /[?&]welcome=1(&|$)/.test(search)
  if (/[?&]welcome=0(&|$)/.test(search)) return false
  if (forced) return !reduced
  return !reduced && !hash && !seen
}

export function heroGesture(step) {
  return HERO_GESTURES[Math.max(0, Math.floor(step) || 0) % HERO_GESTURES.length]
}

export function heroDelay(step) {
  return step > 0 ? HERO_GESTURE_GAP : HERO_FIRST_DELAY
}
