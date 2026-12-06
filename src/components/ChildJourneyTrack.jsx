import React from 'react'
import ActivityArtwork from './ActivityArtwork.jsx'
import YaagviCharacter from './YaagviCharacter.jsx'
import { useSpeech } from '../hooks/useSpeech.js'
import { getChildJourney } from '../utils/childJourney.js'
import './child-journey-track.css'

export default function ChildJourneyTrack({ progress, ageGroup = 'early', activities, profileName = 'Explorer', onLaunch, onExplore }) {
  const { stops, current, completed, total, chapter, previouslyExplored = 0 } = getChildJourney(progress, ageGroup, activities)
  const { speak, speaking, stopSpeaking, primeSpeech } = useSpeech()
  const onTrail = current && stops.some(stop => stop.id === current.id)
  const visibleStops = current && !onTrail ? [{ ...current, detour: true }, ...stops] : stops
  const preview = current ? [current, ...stops.filter(stop => !stop.done && stop.id !== current.id)].slice(0, 3) : []
  const launch = id => { stopSpeaking(); primeSpeech(); onLaunch(id) }
  const currentNumber = stops.find(stop => stop.id === current?.id)?.number
  const narration = current ? `${profileName}, Bumi is here at ${current.name}. ${current.note} Tap the big green button. Finish this activity, then come home to see your next stop. You can stop and come back any time.` : 'You explored every stop on this trail! Take a break, or explore another activity.'
  return <section className="bloom-trail" aria-label="Your adventure trail">
    <div className="bloom-trail-title"><div><p data-testid={chapter ? 'saved-discoveries' : undefined}>{chapter ? previouslyExplored ? `${previouslyExplored} earlier discoveries saved.` : 'Your earlier progress stays saved.' : 'FOLLOW BUMI’S TRAIL'}</p><h2>My adventure trail</h2></div><span>{completed} / {total}<small>{chapter ? 'missions explored' : 'stops explored'}</small></span></div>
    <section className="bloom-trail-current" aria-label="Your next activity">
      <div className="bloom-trail-picture" data-preview={preview.length > 0} aria-hidden="true"><ActivityArtwork id={current?.art || 'colours'}/><div className="bloom-trail-guide"><YaagviCharacter state="point" size="100%" talking={speaking}/></div><span className="bloom-trail-here">{current ? 'Bumi is here!' : 'Look how far you came!'}</span>
        {preview.length > 0 && <div className="bloom-trail-preview">{preview.map((stop, index) => <div key={stop.id}><span>{['Now', 'Next', 'Then'][index]}</span><ActivityArtwork id={stop.art}/><strong>{stop.name}</strong></div>)}</div>}
      </div>
      <div className="bloom-trail-mission"><p className="bloom-trail-kicker">{current ? current.resuming ? 'PICK UP WHERE YOU STOPPED' : `${chapter ? completed ? 'NEXT MISSION' : 'NEW MISSION TRAIL' : 'YOUR NEXT STOP'} · ${currentNumber} OF ${total}` : 'TRAIL EXPLORED'}</p><h3>{current?.name || 'You explored the whole trail!'}</h3><p>{current?.note || 'Your discoveries stay saved. Take a break, or choose something you would love to try again.'}</p>
        <div className="bloom-trail-actions"><button type="button" className="bloom-trail-start" onClick={() => current ? launch(current.id) : onExplore?.()}>{current ? current.resuming ? 'Continue adventure' : current.id === 'picnic' || current.id === 'tiny-picnic' ? 'Play with Bumi' : current.id === 'market' ? 'Start mission' : `Play ${current.name}` : 'Explore more'} <span aria-hidden="true">→</span></button>
        <button type="button" className="bloom-trail-hear" aria-label={speaking ? 'Stop Bumi' : 'Hear Bumi'} onClick={() => speaking ? stopSpeaking() : speak(narration)}><span aria-hidden="true">{speaking ? '■' : '♫'}</span><span className="bloom-trail-hear-label">{speaking ? 'Stop' : 'Hear Bumi'}</span></button></div>
      </div>
    </section>
    <div className="bloom-trail-map-heading"><h3>Your adventure trail</h3><p>Follow the trail. The green stop is yours.</p></div>
    <ol className="bloom-trail-map" aria-label="Adventure stops">
      {visibleStops.map((stop, index) => { const active = stop.id === current?.id; return <li key={stop.id} className="bloom-trail-stop" data-state={active ? 'current' : stop.done ? 'done' : 'later'} aria-current={active ? 'step' : undefined} style={{ '--row-large': Math.floor(index / 4) + 1, '--col-large': Math.floor(index / 4) % 2 ? 4 - index % 4 : index % 4 + 1, '--row-small': Math.floor(index / 2) + 1, '--col-small': Math.floor(index / 2) % 2 ? 2 - index % 2 : index % 2 + 1 }}>
        <span className="bloom-trail-number" aria-hidden="true">{stop.done ? '✓' : stop.detour ? '↳' : stop.number}</span><div className="bloom-trail-stop-art" aria-hidden="true"><ActivityArtwork id={stop.art}/></div>
        <strong>{stop.name}</strong><small>{active ? 'You are here' : stop.done ? 'Explored' : 'Coming up'}</small>
        {(active || stop.done) && <button type="button" className="bloom-trail-stop-play" aria-label={`${active ? 'Go to' : 'Replay'} ${stop.name}`} onClick={() => launch(stop.id)}>{active ? 'Play now →' : 'Play again'}</button>}
      </li> })}
    </ol>
    <p className="bloom-trail-footer">Your place stays saved. One stop is enough for now.</p>
  </section>
}
