import { useEffect, useRef, useState } from 'react'
import YaagviCharacter from './YaagviCharacter.jsx'
import './tiny-picnic-scene.css'

export default function TinyPicnicScene({ speaking = false }) {
  const [flying, setFlying] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  return <div className="tiny-living-picnic" aria-label="Bumi’s sunny picnic">
    <svg viewBox="0 0 760 340" aria-hidden="true"><rect width="760" height="340" rx="28" fill="#d6e9df"/><circle cx="642" cy="65" r="35" fill="#f5cf73"/><path d="M0 200Q160 125 345 200Q570 120 760 190V340H0Z" fill="#9dbc83"/><path d="M0 260Q260 195 510 265Q650 235 760 260V340H0Z" fill="#c7d7a2"/><path d="M235 217H625L681 314H188Z" fill="#e9b49a"/><path d="M217 263H652M328 218L309 314M447 218L460 314M557 218L609 314" stroke="#fff0d7" strokeWidth="13"/><ellipse cx="357" cy="263" rx="47" ry="28" fill="#fffdf2" stroke="#87ad9c" strokeWidth="6"/><path d="M466 239H539L555 285H474Z" fill="#d97f68" stroke="#fff3d8" strokeWidth="5"/><path d="M0 92Q80 40 160 100Q128 160 30 161Z" fill="#729a71" opacity=".5"/></svg>
    <div className="tiny-living-guide"><YaagviCharacter state={flying ? 'wave' : 'idle'} reactionKey={Number(flying)} size="100%" talking={speaking}/></div>
    <button className={`tiny-butterfly${flying ? ' is-flying' : ''}`} aria-label="Say hello to the butterfly" disabled={flying} onClick={() => { setFlying(true); clearTimeout(timer.current); timer.current = setTimeout(() => setFlying(false), 1600) }}><svg viewBox="0 0 90 70" aria-hidden="true"><path d="M44 39C-10-12 1 72 43 45M47 39C100-12 89 72 48 45" fill="#e6a856" stroke="#fff0cf" strokeWidth="4"/><path d="M45 29V53M44 31L36 21M47 31L54 21" stroke="#655a45" strokeWidth="5" strokeLinecap="round"/></svg></button>
    <span className="tiny-butterfly-caption" role="status">{flying ? 'Hello, little butterfly!' : 'Tap the butterfly to say hello.'}</span>
  </div>
}
