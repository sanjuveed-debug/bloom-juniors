import { useEffect, useRef, useState } from 'react'

const speeds = [0.8, 0.9, 1, 1.1, 1.25]
const speedKey = 'bloom.stories.speed'
export function useListening(player, story, seek) {
  const [speed, setSpeed] = useState(() => {
    try {
      const rate = Number(localStorage.getItem(speedKey))
      if (speeds.includes(rate)) return rate
    } catch { /* session only */ }
    return 1
  })
  const deadline = useRef(null)
  const stopped = useRef(false)
  const [label, setLabel] = useState('')
  function check(ended = false) {
    const audio = player.current
    if (!audio || !deadline.current) return stopped.current
    const single = deadline.current === 'end'
    const left = single ? (audio.duration - audio.currentTime) / speed : (deadline.current - Date.now()) / 1000
    if (single ? ended : left <= 0) {
      stopped.current = true
      deadline.current = null
      audio.pause()
      audio.volume = 1
      setLabel('Stopped')
      return true
    }
    setLabel(single ? 'At end' : Math.ceil(left / 60) + ' min')
    if (Number.isFinite(left)) audio.volume = Math.max(0, Math.min(1, left / 6))
    return false
  }
  function timer(minutes) {
    stopped.current = false
    deadline.current = typeof minutes === 'number' ? Date.now() + minutes * 60000 : minutes
    player.current.volume = 1
    setLabel('')
    check()
  }
  function manualPlay() {
    if (stopped.current) timer(null)
  }
  function applyRate() {
    const audio = player.current
    audio.defaultPlaybackRate = speed
    audio.playbackRate = speed
  }
  useEffect(() => {
    applyRate()
    try { localStorage.setItem(speedKey, String(speed)) } catch { /* session only */ }
  }, [speed, story])
  useEffect(() => {
    if (!deadline.current) return
    const tick = () => check()
    const interval = setInterval(tick, 500)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [label, speed])

  useEffect(() => {
    const session = navigator.mediaSession
    if (!session) return
    const audio = player.current
    const cover = story.id === 'one-moonbeam' ? 'moon-window' : story.id
    try {
      session.metadata = new MediaMetadata({title:story.title, artist:'Bloom Stories',
        artwork:[{src:'/stories/' + cover + '.webp', type:'image/webp'}]})
    } catch { /* Native media controls still work without artwork. */ }
    const actions = {
      play: () => { manualPlay(); audio.play().catch(() => {}) },
      pause: () => audio.pause(),
      seekto: e => seek(e.seekTime),
      seekbackward: e => seek(audio.currentTime - (e.seekOffset || 10)),
      seekforward: e => seek(audio.currentTime + (e.seekOffset || 10)),
    }
    function bind(clear) {
      for (const [action, handler] of Object.entries(actions)) {
        try { session.setActionHandler(action, clear ? null : handler) } catch { /* unsupported action */ }
      }
    }
    bind(false)
    return () => { bind(true); session.metadata = null }
  }, [story])
  return {label, timer, speed, setSpeed, check, applyRate, manualPlay}
}

export default function StorySettings({controls, favourite, toggleFavourite, saved, download, status, dialogue, setDialogue}) {
  const dialog = useRef()
  const {label, timer, speed, setSpeed} = controls
  return <>
    <button aria-label="Story settings" onClick={() => dialog.current.showModal()}>{label || 'Settings'}</button>
    <dialog ref={dialog} className="story-settings" aria-label="Story settings">
      <div><strong>Story settings</strong><button onClick={() => dialog.current.close()}>Done</button></div>
      <fieldset><legend>Sleep timer · {label || 'Off'}</legend>
        <div>{[5,10,20,30].map(n => <button key={n} onClick={() => timer(n)}>{n} min</button>)}</div>
        <div><button onClick={() => timer('end')}>Stop after story</button>
          <button onClick={() => timer(null)}>Timer off</button></div>
      </fieldset>
      <fieldset><legend>Listening speed</legend>
        <div>{speeds.map(n => <button key={n} aria-pressed={speed === n} onClick={() => setSpeed(n)}>{n}×</button>)}</div>
      </fieldset>
      <div><button aria-pressed={favourite} onClick={toggleFavourite}>{favourite ? '♥ Favourite' : '♡ Favourite'}</button>
        <button aria-pressed={dialogue} onClick={() => setDialogue(!dialogue)}>Dialogue {dialogue ? 'on' : 'off'}</button></div>
      <div><button disabled={status === 'Downloading…'} onClick={download}>{saved ? 'Remove download' : 'Download for offline'}</button></div>
      <small role="status">{status || (saved ? 'Available in Downloads on this device.' : 'Saves the audio and pictures on this device.')}</small>
    </dialog>
  </>
}
