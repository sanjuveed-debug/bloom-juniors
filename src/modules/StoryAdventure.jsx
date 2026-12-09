import { useEffect, useRef, useState } from 'react'
import StoryShadowStage from '../components/StoryShadowStage.jsx'
import { useSpeech } from '../hooks/useSpeech.js'
import { trackEvent } from '../utils/analytics.js'
import { applyStoryAdventure, normalizeStoryAdventure, STORY_BEATS, STORY_ADVENTURE_TITLE, STORY_HOME_PROMPT } from '../utils/storyAdventure.js'
import './story-adventure.css'

export default function StoryAdventure({ progress = {}, update, onBack, onLibrary, onExplore }) {
  const state = normalizeStoryAdventure(progress.storyAdventure)
  const [playing, setPlaying] = useState(false)
  const [voiceFailed, setVoiceFailed] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [narrationKey, setNarrationKey] = useState(0)
  const { speak, stopSpeaking, speaking, primeSpeech } = useSpeech()
  const request = useRef(0)
  const failed = useRef(false)
  const heading = useRef(null)
  const completionTracked = useRef(state.complete)
  const beat = STORY_BEATS[state.beat]
  const dispatch = action => update(current => applyStoryAdventure(current, action))
  const canContinue = state.mode === 'watch' || (state.beat === 2 ? Boolean(state.prediction) : [3, 5, 6].includes(state.beat) ? state.tested : true)
  const pause = () => { request.current++; setPlaying(false); stopSpeaking() }

  useEffect(() => {
    if (state.complete && !completionTracked.current) {
      trackEvent('story_adventure_complete', { episode: 'giant-shadow', mode: state.mode })
    }
    completionTracked.current = state.complete
  }, [state.complete, state.mode])

  useEffect(() => {
    const visibility = () => {
      setHidden(document.hidden)
      if (document.hidden) { request.current++; setPlaying(false); stopSpeaking() }
    }
    document.addEventListener('visibilitychange', visibility)
    return () => { document.removeEventListener('visibilitychange', visibility); request.current++; stopSpeaking() }
  }, [stopSpeaking])

  useEffect(() => {
    if (!playing || state.complete) return
    const token = ++request.current
    failed.current = false
    setVoiceFailed(false)
    let timer
    const read = () => speak(beat.text, { mood: 'story', voice: 'en-US-AvaMultilingualNeural', onError: () => {
      if (request.current === token) { failed.current = true; setVoiceFailed(true) }
    }, onEnd: () => {
      if (request.current !== token || failed.current) return
      if (state.mode === 'watch') {
        if ([3, 5].includes(state.beat)) update(current => applyStoryAdventure(current, { type: 'MOVE', position: state.beat === 3 ? 100 : 0 }))
        if (state.beat === 6) update(current => applyStoryAdventure(current, { type: 'OFF' }))
        timer = setTimeout(() => {
          if (request.current === token) update(current => applyStoryAdventure(current, { type: 'NEXT', beat: state.beat }))
        }, [3, 5, 6].includes(state.beat) ? 1800 : 1100)
      }
    } })
    read()
    return () => { request.current++; clearTimeout(timer); stopSpeaking() }
  // Position changes must not restart a sentence or its action timer.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, state.beat, state.complete, state.mode, speak, stopSpeaking, update, narrationKey])

  useEffect(() => { if (playing) heading.current?.focus({ preventScroll: true }) }, [state.beat, state.complete])

  const start = mode => { primeSpeech(); dispatch({ type: 'START', mode }); setPlaying(true); trackEvent('story_adventure_start', { episode: 'giant-shadow', mode, scene: state.beat + 1 }) }
  const next = () => { request.current++; stopSpeaking(); dispatch({ type: 'NEXT', beat: state.beat }) }
  const replay = () => { pause(); dispatch({ type: 'REPLAY' }) }
  const off = Boolean(beat.off || (state.beat === 6 && state.tested))
  const instruction = state.mode === 'watch' ? 'Watch Bumi. The story moves on by itself.'
    : !canContinue ? state.beat === 2 ? 'Tap a rabbit: bigger or smaller?'
      : state.beat === 6 ? 'Tap “Switch off the torch”.'
        : state.beat === 3 ? 'Move the torch closer to the rabbit.' : 'Move the torch farther from the rabbit.'
      : 'Ready? Tap Next scene.'

  return <main className={`story-adventure${playing && !state.complete ? ' is-playing' : ''}`}>
    <header className="story-adventure-nav">
      <button onClick={() => { pause(); onBack() }} aria-label="Back to Bloom">← <span>Bloom</span></button>
      <span>BUMI’S LITTLE ADVENTURES</span>
      {onLibrary ? <button onClick={() => { pause(); onLibrary() }}>Story library <span aria-hidden="true">↗</span></button> : <span>AGES 4–6</span>}
    </header>
    <div className="story-adventure-shell">
      <div className="story-adventure-heading"><p>EPISODE 01 · LIGHT & SHADOW</p><h1>{STORY_ADVENTURE_TITLE}</h1><p>A tiny paper rabbit. An enormous surprise.</p></div>
      <StoryShadowStage position={state.position} off={off} scene={state.beat} tested={state.tested} pose={beat.pose} talking={speaking} paused={!playing || hidden || state.complete}
        onPositionChange={playing && !hidden && !state.complete && state.mode === 'play' && [3, 5].includes(state.beat) ? position => dispatch({ type: 'MOVE', position }) : undefined}/>
      {!playing && !state.complete ? <section className="story-adventure-start" aria-label="Choose how to enjoy the story">
        <div><p className="story-eyebrow">A STORY YOU CAN STEP INTO</p><h2>{state.updatedAt ? 'Ready for the next bit?' : 'Bumi has a mystery for you.'}</h2><p>Listen to the story, or help Bumi make the shadows change.</p></div>
        <div className="story-start-actions"><button className="story-primary story-watch" onClick={() => start('watch')}><span aria-hidden="true">▶</span> Watch & listen<small>The story plays itself</small></button><button className="story-secondary" onClick={() => start('play')}><span aria-hidden="true">▷</span> {state.updatedAt ? 'Continue & play' : 'Play the story'}<small>You control the torch</small></button></div>
        {state.updatedAt > 0 && <button className="story-text-button" onClick={replay}>Start from the beginning</button>}
      </section> : state.complete ? <section className="story-adventure-ending">
        <p className="story-eyebrow">THE END · YOUR IDEAS BEGIN</p><h2 ref={heading} tabIndex={-1}>A little light. A big discovery.</h2><p>The paper stayed the same size. Moving the torch changed its shadow.</p>
        <div className="story-home-idea"><h3>Your own little shadow theatre</h3><p>{STORY_HOME_PROMPT}</p><button className="story-text-button" onClick={() => speak(STORY_HOME_PROMPT, { mood: 'guide' })}>♫ Hear the home idea</button></div>
        <div className="story-ending-actions"><button className="story-primary" onClick={replay}>Play again</button>{onExplore && <button className="story-secondary" onClick={() => { pause(); onExplore() }}>Try the shadow lab →</button>}<button className="story-text-button" onClick={() => { pause(); onBack() }}>Finish for now</button></div>
        <p className="story-small">{state.report?.mode === 'watch' ? 'Listened to the story.' : 'Explored the story together.'} No score, and no claim of independent understanding.</p>
      </section> : <section className="story-adventure-caption" aria-label="Story and controls">
        <div className="story-playback"><span>SCENE {state.beat + 1} OF {STORY_BEATS.length} · {state.mode === 'watch' ? 'WATCH & LISTEN' : 'PLAY THE STORY'}</span><button onClick={pause} aria-label="Pause story">Ⅱ Pause</button><button onClick={() => { request.current++; stopSpeaking(); setNarrationKey(key => key + 1) }} aria-label="Hear this scene again">↺ Hear again</button></div>
        <div className="story-scene-dots" aria-label={`Scene ${state.beat + 1} of ${STORY_BEATS.length}`}>{STORY_BEATS.map((_, i) => <span key={i} className={i <= state.beat ? 'is-reached' : ''}/>)}</div>
        <h2 ref={heading} tabIndex={-1}>{beat.title}</h2>
        <p className="story-instruction" role="status">{instruction}</p>
        <div className="story-interaction">
        {state.mode === 'play' && state.beat === 2 && <div className="story-predictions" aria-label="Make a prediction">{['Bigger', 'Smaller'].map((choice, i) => <button key={choice} aria-pressed={state.prediction === choice} onClick={() => dispatch({ type: 'PREDICT', prediction: choice })}><svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="37" rx={i ? 9 : 17} ry={i ? 10 : 17} fill="currentColor"/><ellipse cx="23" cy={i ? 24 : 15} rx="4" ry={i ? 9 : 13} fill="currentColor"/><ellipse cx="37" cy={i ? 24 : 15} rx="4" ry={i ? 9 : 13} fill="currentColor"/></svg>{choice}</button>)}</div>}
        {state.mode === 'play' && [3, 5].includes(state.beat) && <div className="story-torch-controls"><label>Move the torch<input type="range" min="0" max="100" value={state.position} aria-label="Torch distance from paper rabbit" onChange={event => dispatch({ type: 'MOVE', position: Number(event.target.value) })}/><span>Farther from rabbit <b>Closer to rabbit</b></span></label><button className="story-secondary" onClick={() => dispatch({ type: 'MOVE', position: state.beat === 3 ? 100 : 0 })}>{state.beat === 3 ? 'Move closer →' : '← Move farther away'}</button><p role="status">{state.tested ? state.beat === 3 ? 'Look! The shadow grew.' : 'Look! The shadow shrank.' : 'Try moving the torch all the way.'}</p></div>}
        {state.mode === 'play' && state.beat === 6 && <button className="story-secondary" onClick={() => dispatch({ type: 'OFF' })}>{state.tested ? 'Torch off · shadow gone' : 'Switch off the torch'}</button>}
        {state.prediction && state.beat === 4 && state.mode === 'play' && <p className="story-small">You guessed {state.prediction.toLowerCase()}. We tried it, and the shadow grew. Every guess is worth exploring.</p>}
        </div>
        <div className="story-next"><span>{voiceFailed ? 'Tap Hear again, or read this scene.' : instruction}</span><button className="story-primary" disabled={!canContinue} onClick={next}>{state.beat === 7 ? 'Our discovery →' : 'Next scene →'}</button></div>
        <details className="story-transcript"><summary>Read this scene</summary><p className="story-narration">{beat.text}</p></details>
        {voiceFailed && <p role="status" className="story-voice-error">The voice could not play. You can read together and use Next scene, or tap Hear again to retry.</p>}
      </section>}
      <details className="story-parent-note"><summary>For grown-ups: about this adventure</summary><p>An original Bloom story with a simplified light model: one small torch, an opaque paper puppet and a fixed wall. Shadow size follows the distance between them. Real torches may make softer edges. Watch mode records listening, not a prediction or a test performed by your child. There is a natural ending; another episode never starts automatically.</p></details>
    </div>
  </main>
}

import './compact-discovery.css'
