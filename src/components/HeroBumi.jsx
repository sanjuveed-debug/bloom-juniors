import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import confetti from '../lib/celebrate.js'
import YaagviCharacter from './YaagviCharacter.jsx'
import { HERO_GLANCE_GESTURES, HERO_GLANCE_MS, HERO_TAP_GESTURE, heroDelay, heroGesture } from '../utils/bumiHero.js'

// Bumi on the public homepage. Waves hello, then makes a small gesture now and
// then while the hero is on screen, and celebrates when tapped. With reduced
// motion Bumi stays still and only answers a tap.
export default function HeroBumi({ size = 310, attentionTarget = null, active = true, talking = false }) {
  const holder = useRef(null)
  const step = useRef(0)
  const reduced = useReducedMotion()
  const [watching, setWatching] = useState(false)
  const [reaction, setReaction] = useState({ state: 'idle', key: 0 })

  useEffect(() => {
    let inView = true
    const sync = () => setWatching(!document.hidden && inView)
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync() }, { threshold: 0.4 })
    if (holder.current) observer?.observe(holder.current)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', sync) }
  }, [])

  useEffect(() => {
    if (!watching || reduced || !active) return undefined
    const timer = setTimeout(() => {
      const state = heroGesture(step.current)
      step.current += 1
      setReaction(previous => ({ state, key: previous.key + 1 }))
    }, heroDelay(step.current))
    return () => clearTimeout(timer)
  }, [watching, reduced, active, reaction.key])

  // While wondering or hopping, Bumi glances up at the question written above.
  const [glance, setGlance] = useState(null)
  useEffect(() => {
    if (!HERO_GLANCE_GESTURES.includes(reaction.state) || !holder.current) return undefined
    const box = holder.current.getBoundingClientRect()
    setGlance({ x: box.left + box.width * 0.56, y: box.top - box.height * 0.5 })
    const timer = setTimeout(() => setGlance(null), HERO_GLANCE_MS)
    return () => { clearTimeout(timer); setGlance(null) }
  }, [reaction])

  useEffect(() => {
    if (!reduced || reaction.state === 'idle') return undefined
    const timer = setTimeout(() => setReaction(previous => ({ state: 'idle', key: previous.key + 1 })), 1800)
    return () => clearTimeout(timer)
  }, [reduced, reaction])

  // A tap sends a little burst of leaves up from Bumi (not under reduced motion).
  const leaves = () => {
    if (reduced || !holder.current || typeof window === 'undefined') return
    const box = holder.current.getBoundingClientRect()
    const leaf = confetti.shapeFromPath?.({ path: 'M0 10C2 0 12 0 14 10C12 20 2 20 0 10Z' })
    confetti({ particleCount: 34, spread: 75, startVelocity: 28, gravity: 0.9, ticks: 160, scalar: 1.1, origin: { x: (box.left + box.width / 2) / window.innerWidth, y: (box.top + box.height * 0.35) / window.innerHeight }, colors: ['#7fb069', '#b5d99c', '#f6d64b', '#5ec8c8', '#f4a261'], shapes: leaf ? [leaf, 'circle'] : ['circle'], disableForReducedMotion: true })
  }
  return <button ref={holder} type="button" className="public-bumi" data-hero-gesture={reaction.state} aria-label="Say hello to Bumi" onClick={() => { leaves(); setReaction(previous => ({ state: HERO_TAP_GESTURE, key: previous.key + 1 })) }}>
    <YaagviCharacter size={size} state={reaction.state} reactionKey={reaction.key} attentionTarget={attentionTarget || glance} talking={talking}/>
  </button>
}
