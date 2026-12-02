import { useId, useRef, useState } from 'react'
import './counting-river.css'

export default function CountingRiver({ question, disabled = false, onCounted }) {
  const [counted, setCounted] = useState([])
  const [pointerMotion, setPointerMotion] = useState(false)
  const countedRef = useRef([])
  const waterfallClip = `${useId().replace(/:/g, '')}-counting-water`
  const total = question.count + (question.extra || 0)
  const count = (index, event) => {
    if (disabled || document.hidden || countedRef.current.includes(index)) return
    const next = [...countedRef.current, index]
    countedRef.current = next
    setCounted(next)
    const animate = event.detail !== 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPointerMotion(animate)
    if (animate) {
      const box = event.currentTarget.getBoundingClientRect()
      onCounted?.({ x: box.left + box.width / 2, y: box.top + box.height / 2 })
    }
  }
  const reset = () => {
    if (disabled || document.hidden) return
    countedRef.current = []
    setCounted([])
    setPointerMotion(false)
  }
  return <div className="counting-river" data-testid="toddler-counting-scene" data-pointer-motion={pointerMotion}>
    <p className="counting-river-instruction">{question.extra ? 'Count them all. The new one has a gold edge.' : 'Tap each picture once as you count.'}</p>
    <div className="counting-river-stage">
      <svg className="counting-river-landscape" viewBox="0 0 600 340" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs><clipPath id={waterfallClip}><rect x="440" y="36" width="78" height="108" /></clipPath></defs>
        <rect width="600" height="340" fill="#d6eced"/>
        <path d="M0 80Q100 0 210 75T420 65T600 50V340H0Z" fill="#b5cfb0"/>
        <path d="M0 155Q130 90 245 154T450 120T600 135V340H0Z" fill="#86b099"/>
        <path d="M417 30L540 35L552 130L475 153L402 126Z" fill="#729897"/>
        <path d="M444 34H509L517 149H440Z" fill="#96d2d8"/>
        <g clipPath={`url(#${waterfallClip})`}><g className="counting-river-flow" style={{ transform: `translateY(${counted.length * 12}px)` }}>
          {Array.from({ length: 10 }, (_, index) => {
            const y = index * 36 - 180
            return <path key={index} d={`M454 ${y}v14M482 ${y + 18}v14M501 ${y + 5}v13`} fill="none" stroke="#ecfaf1" strokeWidth="7" strokeLinecap="round" />
          })}
        </g></g>
        <path d="M478 132Q570 178 484 219Q375 271 600 311V340H411Q241 277 401 204Q490 161 444 146Z" fill="#85c8d2"/>
        <path d="M459 154Q514 177 443 211M438 255Q449 282 554 302" fill="none" stroke="#d9f3ed" strokeWidth="7" strokeLinecap="round"/>
        <path d="M0 220Q125 181 308 231L375 340H0Z" fill="#c9dcaf"/>
        <ellipse cx="477" cy="148" rx="51" ry="8" fill="#ecf9ee"/>
        <path d="M37 38V80M17 59H59M562 214V243M550 229H574" stroke="#f8f4d0" strokeWidth="5" strokeLinecap="round"/>
      </svg>
      <div className="counting-river-objects" style={{ '--count-columns': Math.min(4, total), '--count-columns-wide': Math.min(5, total) }}>
        {Array.from({ length: total }, (_, index) => {
          const order = counted.indexOf(index) + 1
          const isNew = index >= question.count
          return <button key={index} type="button" className="counting-river-object" aria-pressed={order > 0}
            aria-label={order ? `Counted ${isNew ? 'new ' : ''}picture ${index + 1}, number ${order}` : `Count ${isNew ? 'new ' : ''}picture ${index + 1}`}
            disabled={disabled} data-new={isNew || undefined} onClick={event => count(index, event)}>
            <span className="counting-river-picture" aria-hidden="true">{question.emoji}</span>
            {order > 0 && <span className="counting-river-number" aria-hidden="true">{order}</span>}
          </button>
        })}
      </div>
    </div>
    <div className="counting-river-tools">
      <span role="status" aria-live="polite" aria-atomic="true">{counted.length ? `${counted.length} counted` : 'Touch and count'}</span>
      <button type="button" onClick={reset} disabled={disabled || counted.length === 0} aria-label="Start counting again">Start again <span aria-hidden="true">↺</span></button>
    </div>
  </div>
}
