import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import BumiCharacter from './BumiCharacter.jsx'
import BloomLogo from './BloomLogo.jsx'
import { WELCOME_LEAVE_MS, WELCOME_LINES, WELCOME_MS, WELCOME_SESSION_KEY, shouldShowWelcome } from '../utils/bumiHero.js'

function seenThisSession() {
  try { return sessionStorage.getItem(WELCOME_SESSION_KEY) === '1' } catch { return false }
}
function rememberSeen() {
  try { sessionStorage.setItem(WELCOME_SESSION_KEY, '1') } catch {}
}

// A short hello that covers the public homepage while it loads: Bumi rises in,
// waves, hops, and the page appears. Any tap, the button, Escape, or the timer
// ends it. It never plays twice in one session or under reduced motion.
export default function BumiWelcome({ onDone, onGreet }) {
  const reduced = useReducedMotion()
  const [show] = useState(() => typeof window !== 'undefined' && shouldShowWelcome({ reduced: Boolean(reduced), hash: window.location.hash, search: window.location.search, seen: seenThisSession() }))
  const [leaving, setLeaving] = useState(false)
  const [pose, setPose] = useState({ state: 'wave', key: 0 })
  const finished = useRef(false)

  useEffect(() => {
    if (!show) { onDone?.(); return undefined }
    rememberSeen()
    const hop = setTimeout(() => setPose({ state: 'hop', key: 1 }), 1500)
    const end = setTimeout(() => setLeaving(true), WELCOME_MS)
    const onKey = event => { if (event.key === 'Escape') setLeaving(true) }
    window.addEventListener('keydown', onKey)
    return () => { clearTimeout(hop); clearTimeout(end); window.removeEventListener('keydown', onKey) }
  // Runs once for the mounted welcome.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show])

  useEffect(() => {
    if (!leaving || finished.current) return undefined
    const timer = setTimeout(() => { finished.current = true; onDone?.() }, WELCOME_LEAVE_MS)
    return () => clearTimeout(timer)
  }, [leaving, onDone])

  // A tap is a user gesture, so Bumi can say the greeting aloud as the page opens.
  const greeted = useRef(false)
  const tapped = () => {
    if (!greeted.current) { greeted.current = true; onGreet?.(WELCOME_LINES.join(' ')) }
    setLeaving(true)
  }

  if (!show || finished.current) return null
  return <section className="public-welcome" data-leaving={leaving ? 'true' : 'false'} aria-label="Welcome from Bumi" onPointerDown={tapped}>
    <div className="public-welcome-logo"><BloomLogo/></div>
    <div className="public-welcome-bumi"><BumiCharacter size="min(92vw, 56vh, 520px)" state={pose.state} reactionKey={pose.key}/></div>
    <div className="public-welcome-text" aria-live="polite">{WELCOME_LINES.map((line, i) => <p key={line} className="public-welcome-line" style={{ animationDelay: `${500 + i * 600}ms` }}>{line}</p>)}</div>
    <button type="button" className="public-welcome-go" onClick={tapped}>Let’s go <span aria-hidden="true">→</span></button>
  </section>
}
