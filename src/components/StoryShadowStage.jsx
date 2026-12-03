import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'framer-motion'
import BumiCharacter from './BumiCharacter.jsx'
import { storyShadowGeometry } from '../utils/storyAdventure.js'
import './story-shadow-stage.css'

const rabbit = 'M-11 7C-23 2-22-16-11-20C-18-46-7-49-3-22C3-51 16-45 8-18C24-10 21 8 10 12C22 23 13 27 1 23C-15 28-24 18-11 7Z'

const SHOTS = [
  { camera: 'translate(-18%, 7%) scale(1.55)', actor: 'translate(0%, 0%) rotate(-7deg)', look: 'shadow' },
  { camera: 'translate(-2%, 5%) scale(1.65)', actor: 'translate(9%, -2%) rotate(4deg)', look: 'paper' },
  { actor: 'translate(0%, 0%) rotate(0deg)', look: 'audience' },
  { actor: 'translate(9%, -2%) rotate(2deg)', look: 'shadow' },
  { actor: 'translate(5%, -6%) rotate(-2deg)', look: 'shadow' },
  { actor: 'translate(9%, -2%) rotate(2deg)', look: 'shadow' },
  { actor: 'translate(0%, 0%) rotate(-4deg)', look: 'shadow' },
  { actor: 'translate(0%, 0%) rotate(0deg)', look: 'audience' },
]

export default function StoryShadowStage({ position = 0, off = false, pose = 'idle', talking = false, paused = false, preview = false, scene = 2, tested = false, onPositionChange }) {
  const id = useId().replace(/:/g, '')
  const reduced = useReducedMotion()
  const stage = useRef(null)
  const camera = useRef(null)
  const actor = useRef(null)
  const [attentionTarget, setAttentionTarget] = useState(null)
  const shot = SHOTS[scene] || SHOTS[2]
  const actingPose = tested ? ({ 3: 'celebrate', 5: 'nod', 6: 'wave' }[scene] || pose) : pose
  const actorTransform = tested && scene === 3 ? SHOTS[4].actor : shot.actor
  useLayoutEffect(() => {
    const animations = []
    for (const [node, transform] of [[camera.current, preview ? 'none' : shot.camera || 'none'], [actor.current, preview ? 'none' : actorTransform]]) {
      if (reduced || preview) { node.style.transform = transform; continue }
      if (paused) continue
      const animation = node.animate([{ transform: getComputedStyle(node).transform }, { transform }], {
        duration: 650, easing: 'cubic-bezier(.77, 0, .175, 1)', fill: 'forwards',
      })
      animations.push([node, animation])
    }
    // Keep the current picture when paused or interrupted, then continue from it.
    return () => animations.forEach(([node, animation]) => {
      node.style.transform = getComputedStyle(node).transform
      animation.cancel()
    })
  }, [shot, actorTransform, paused, preview, reduced])
  useEffect(() => {
    const look = () => {
      const rect = stage.current?.getBoundingClientRect()
      if (!rect) return
      setAttentionTarget(preview || shot.look === 'audience' ? null : {
        x: rect.left + rect.width * (shot.look === 'paper' ? .54 : .84),
        y: rect.top + rect.height * .45,
      })
    }
    look()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(look)
    observer?.observe(stage.current)
    window.addEventListener('scroll', look, { passive: true })
    return () => { observer?.disconnect(); window.removeEventListener('scroll', look) }
  }, [shot, preview])
  const [displayPosition, setDisplayPosition] = useState(position)
  const current = useRef(position)
  useEffect(() => {
    if (reduced || preview) { current.current = position; setDisplayPosition(position); return }
    if (paused || current.current === position) return
    // A content demonstration: geometry must update together, rather than stretching a static shadow.
    const animation = animate(current.current, position, { duration: .65, ease: [.77, 0, .175, 1], onUpdate: value => {
      current.current = value
      setDisplayPosition(value)
    } })
    return () => animation.stop()
  }, [position, reduced, paused, preview])
  const { lightX, scale } = storyShadowGeometry(displayPosition)
  const moveTorch = event => {
    const value = Number(event.target.value)
    // Direct manipulation follows the finger; button/watch demonstrations keep their easing.
    current.current = value
    setDisplayPosition(value)
    onPositionChange(value)
  }
  return <div ref={stage} data-story-scene={scene} className={`story-stage${paused ? ' is-paused' : ''}${preview ? ' is-preview' : ''}`}>
    <div ref={camera} className="story-stage-camera" data-testid="story-camera">
    <svg viewBox="0 0 900 490" role="img" aria-label={off ? 'The torch is off. The paper rabbit is still there, but its torch shadow has disappeared.' : `A small paper rabbit blocks torch light. Its shadow on the wall is ${position > 50 ? 'big' : 'small'}.`}>
      <defs>
        <linearGradient id={`${id}-room`} x2="0" y2="1"><stop stopColor="#242943"/><stop offset="1" stopColor="#49516d"/></linearGradient>
        <linearGradient id={`${id}-floor`} x2="0" y2="1"><stop stopColor="#c89772"/><stop offset="1" stopColor="#8b5c50"/></linearGradient>
        <linearGradient id={`${id}-wall`} x2="0" y2="1"><stop stopColor={off ? '#646477' : '#ffebbd'}/><stop offset="1" stopColor={off ? '#55596d' : '#dfbd91'}/></linearGradient>
        <linearGradient id={`${id}-beam`}><stop stopColor="#ffefaf" stopOpacity=".65"/><stop offset="1" stopColor="#ffe9b9" stopOpacity=".15"/></linearGradient>
      </defs>
      <rect width="900" height="490" fill={`url(#${id}-room)`}/>
      <path d="M0 0H900V26H0Z" fill="#8d655b"/><path d="M0 32H900" stroke="#bd9380" strokeWidth="3"/>
      <path d="M45 350V90Q45 55 80 55H238Q268 55 268 90V350Z" fill="#1c243e" stroke="#aa8d7e" strokeWidth="10"/>
      <path d="M156 60V344M50 188H263" stroke="#aa8d7e" strokeWidth="7"/>
      <circle cx="204" cy="112" r="27" fill="#ffe5a2"/><circle cx="215" cy="102" r="26" fill="#1c243e"/>
      {[[78,94],[120,138],[228,244],[97,260],[191,302],[233,158]].map(([x,y]) => <path key={x} d={`M${x-3} ${y}h6M${x} ${y-3}v6`} stroke="#f5d8ad" strokeWidth="2"/>)}
      <path d="M0 377H900V490H0Z" fill={`url(#${id}-floor)`}/>
      <path d="M0 380H900M0 437H900M125 380L65 490M390 380L375 490M650 380L690 490" stroke="#6b4f4b" strokeWidth="3" opacity=".32"/>
      <ellipse cx="430" cy="427" rx="300" ry="33" fill="#624e56" opacity=".26"/>
      <path d="M636 64H844V381H636Z" fill="#765f65" stroke="#bc9980" strokeWidth="9"/>
      <path d="M654 79H829V365H654Z" fill={`url(#${id}-wall)`}/>
      <path d="M624 54Q652 54 672 64L657 363L621 382Z M837 59Q867 49 890 60L892 389L848 367Z" fill="#b8736b"/>
      <path d="M638 64L628 365M865 62L873 373" stroke="#8d5058" strokeWidth="9" opacity=".5"/>
      {!off && <>
        <path d={`M${lightX} 260L780 87V365Z`} fill={`url(#${id}-beam)`}/>
        <g transform={`translate(753 260) scale(${scale * .36} ${scale * .6})`} data-story-shadow-scale={scale.toFixed(3)}><path d={rabbit} fill="#333047"/></g>
      </>}
      <path d="M480 280V384M461 387H500" stroke="#9a684d" strokeWidth="8" strokeLinecap="round"/>
      <g data-story-puppet transform="translate(480 260) scale(.6)"><path d={rabbit} fill="#edb795" stroke="#ffdeba" strokeWidth="2"/><circle cx="8" cy="-7" r="2" fill="#65483e"/></g>
      <g transform={`translate(${lightX} 260)`} data-story-torch-position={position}>
        <path d="M-65 13L-78 122M-28 13L-12 122" stroke="#755e58" strokeWidth="7" strokeLinecap="round"/>
        <rect x="-95" y="-15" width="74" height="32" rx="10" fill="#e7b96b" stroke="#795a46" strokeWidth="3"/>
        <path d="M-25-15L0-28V28L-25 17Z" fill="#85bfb5" stroke="#426e79" strokeWidth="3"/>
        <ellipse rx="5" ry="25" fill={off ? '#597583' : '#fff0b0'}/>
        <rect x="-70" y="-21" width="20" height="8" rx="4" fill="#fbebcb"/>
      </g>
      <g fill="#f2d5ad"><path d="M320 71Q435 117 591 64" fill="none" stroke="#9e8d83" strokeWidth="3"/>{[[335,78],[397,92],[460,94],[526,83],[584,68]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="6"/>)}</g>
      <g transform="translate(67 410) rotate(-8)"><rect width="77" height="13" rx="4" fill="#bd888c"/><rect x="7" y="-13" width="73" height="12" rx="3" fill="#e0b86d"/><rect x="2" y="-27" width="68" height="13" rx="3" fill="#7ea998"/></g>
    </svg>
    {onPositionChange && !preview && !paused && !off && <>
      <input className="story-stage-torch-control" type="range" min="0" max="100" value={position}
        aria-label="Move torch in the picture" aria-valuetext={`${position}% closer to the paper rabbit`}
        aria-describedby={`${id}-torch-hint`} onChange={moveTorch}/>
      <span id={`${id}-torch-hint`} className="story-stage-torch-hint">Drag the torch ↔</span>
    </>}
    </div>
    <div ref={actor} className="story-stage-bumi" data-testid="story-actor">
      <BumiCharacter state={actingPose} reactionKey={`${scene}-${actingPose}-${off}`} size="100%" talking={talking} paused={paused} attentionTarget={attentionTarget} autoIdle={1600}/>
    </div>
    {!preview && <div className="story-stage-label" aria-hidden="true">BUMI’S LITTLE THEATRE</div>}
  </div>
}
