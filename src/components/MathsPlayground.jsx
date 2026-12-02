import { useState } from 'react'
import { useSpeech } from '../hooks/useSpeech.js'
import './maths-playground.css'

export default function MathsPlayground({ fractions = true, initialMode = 'groups' }) {
  const [mode, setMode] = useState(initialMode)
  const [rows, setRows] = useState(2)
  const [columns, setColumns] = useState(3)
  const [parts, setParts] = useState(4)
  const [shaded, setShaded] = useState([0])
  const { speak, stopSpeaking, speaking } = useSpeech()
  const explanation = mode === 'groups'
    ? `${rows} equal groups of ${columns} make ${rows * columns}. ${Array(rows).fill(columns).join(' plus ')} equals ${rows * columns}. Change one number and see what changes.`
    : `One whole is split into ${parts} equal pieces. You shaded ${shaded.length} of them. All the pieces are the same size. Tap a piece to change your fraction.`
  const step = (label, value, setValue, max) => <div className="maths-lab-step"><span>{label}</span><button aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= 1} onClick={() => setValue(value - 1)}>−</button><output aria-label={label}>{value}</output><button aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => setValue(value + 1)}>+</button></div>
  return <details className="maths-playground" onToggle={event => { if (!event.currentTarget.open) stopSpeaking() }}>
    <summary><span aria-hidden="true">✦</span><span>Build it. Change it. See why.<small>A hands-on maths playground</small></span><span aria-hidden="true">＋</span></summary>
    <div className="maths-playground-body">
      {fractions && <div className="maths-lab-modes" aria-label="Choose a maths model">{[['groups', 'Make equal groups'], ['fractions', 'Share a whole']].map(([id, label]) => <button key={id} aria-pressed={mode === id} onClick={() => { stopSpeaking(); setMode(id) }}>{label}</button>)}</div>}
      <p className="maths-lab-invitation">{mode === 'groups' ? 'What changes when you add one more group?' : 'Can different numbers of equal pieces make the same share?'}</p>
      {mode === 'groups' ? <>
        <div className="maths-lab-array" role="img" aria-label={`${rows} equal groups of ${columns} counters; ${rows * columns} altogether.`}>{Array.from({ length: rows }, (_, row) => <div className="maths-lab-group" key={row}>{Array.from({ length: columns }, (_, col) => <span key={col} className="maths-lab-counter"/>)}</div>)}</div>
        <p className="maths-lab-equation" aria-live="polite">{rows} × {columns} = <strong>{rows * columns}</strong><small>{Array(rows).fill(columns).join(' + ')} = {rows * columns}</small></p>
        <div className="maths-lab-controls">{step('Groups', rows, setRows, 5)}{step('In each group', columns, setColumns, 6)}</div>
      </> : <>
        <div className="maths-lab-fraction" role="group" aria-label={`One whole with ${parts} equal pieces. Tap pieces to shade them.`}>{Array.from({ length: parts }, (_, index) => <button key={index} aria-label={`Piece ${index + 1} of ${parts}`} aria-pressed={shaded.includes(index)} onClick={() => setShaded(previous => previous.includes(index) ? previous.filter(i => i !== index) : [...previous, index])}><span className={shaded.includes(index) ? 'is-shaded' : ''}/></button>)}</div>
        <p className="maths-lab-equation" aria-live="polite"><strong>{shaded.length}/{parts}</strong><small>{shaded.length} of {parts} equal pieces shaded</small></p>
        <label className="maths-lab-parts">Equal pieces in the whole<input type="range" min="2" max="8" value={parts} aria-label="Equal pieces in the whole" onChange={event => { setParts(Number(event.target.value)); setShaded([]) }}/></label>
      </>}
      <button className="maths-lab-hear" onClick={() => speaking ? stopSpeaking() : speak(explanation, { mood: 'guide' })}>{speaking ? '■ Stop listening' : '♫ Hear what changed'}</button>
      <p className="maths-lab-note">Explore as much as you like. No timer, no score. Try making the same model with buttons or paper at home.</p>
    </div>
  </details>
}
