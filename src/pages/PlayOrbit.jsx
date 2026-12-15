import { useState } from 'react'

export default function PlayOrbit() {
  const [mode, change] = useState('drop')
  const orbit = mode === 'orbit'
  return <main className="min-h-dvh bg-indigo-950 text-white text-center p-3">
    <nav className="mx-auto flex max-w-xl justify-between">
      <a className="p-3" href="/stories?shelf=Discovery">‹ Stories</a>
      <a className="p-3" href="/learning">Bloom Learning →</a>
    </nav>
    <h1 className="text-2xl font-bold">Why doesn’t a spaceship fall?</h1>
    <svg viewBox="0 0 360 230" style={{height:'clamp(125px,42dvh,390px)',maxWidth:'100%',margin:'auto'}} role="img" aria-label={orbit ? 'A spacecraft follows a circle around Earth' : 'A spacecraft falls straight down to Earth'}>
      <circle cx="180" cy="115" r="50" fill="#64cfff"/>
      <path fill="#3bba91" d="M134 96Q162 68 180 80L160 110L177 125L157 147Q125 128 134 96M220 90L191 110L202 119L197 150Q242 131 220 90"/>
      <path d={orbit ? 'M180 16a99 99 0 1 1-.01 0' : 'M180 16V65'} stroke="#ffda83" strokeDasharray="4 4" fill="none"/>
      <g key={mode} transform={orbit ? 'translate(279 115)' : 'translate(180 53)'}>
        {!matchMedia('(prefers-reduced-motion: reduce)').matches && <animateMotion dur={orbit ? '5s' : '1s'} path={orbit ? 'M-99 -99a99 99 0 1 1-.01 0' : 'M0 -37V0'} repeatCount={orbit ? 'indefinite' : '1'}/>}
        <rect x="-18" y="-5" width="36" height="10" rx="2" fill="#ffd584"/>
        <circle r="10" fill="white"/><circle r="6" fill="#3f4677"/>
      </g>
    </svg>
    <div className="flex gap-2 justify-center">{['drop','orbit'].map(key =>
      <button key={key} onClick={() => change(key)} aria-pressed={mode === key}
        className={'rounded-full px-4 py-3 font-bold border ' + (mode === key ? 'bg-amber-200 text-indigo-950' : '')}>
        {key === 'drop' ? 'Drop it' : 'Go sideways fast'}
      </button>)}</div>
    <p className="max-w-md mx-auto my-4 text-lg" aria-live="polite">{orbit
      ? 'Gravity still pulls the ship. It moves sideways so fast that it keeps falling around Earth. That’s an orbit!'
      : 'It does fall! Earth’s gravity pulls the ship down. Now try giving it a big sideways push.'}</p>
  </main>
}
