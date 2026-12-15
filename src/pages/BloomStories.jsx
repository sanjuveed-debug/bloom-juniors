import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import StorySettings, { useListening } from './StorySettings'
import { downloaded, localRecording, setDownload, track } from './storyDownloads'
import library from './bedtime-library.json'
import './bloom-stories.css'

const moonScenes = [
  ['window', 'Bumi points to the full moon as Nani holds the curtain open.'],
  ['walk', 'Bumi runs ahead of Nani under a mango tree on their moonlit walk home.'],
  ['flower', 'Bumi and Nani see the moon perched like a hat above a red flower.'],
  ['sleep', 'Nani tucks a sleeping Bumi under a blue quilt in a shaft of moonlight.'],
]

const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')

const moon = library.find(story => story.id === 'one-moonbeam')
const secondPictureTurn = { kalam: 7, patel: 11, butter: 9, ganesha: 9, hanuman: 11, lion: 11, crow: 11, firefly: 9 }
const flightScenes = [
  ['kalpana-fold', 'Nani folds an envelope into a paper plane with Bumi.'],
  ['kalpana-slipper', 'The paper plane lands in a purple slipper.'],
  ['kalpana-glider', 'A white glider sails over fields at sunset.'],
  ['kalpana-earth', 'Rivers and city lights shine on Earth below.'],
]
// Dialogue turns and picture indexes, including the four shared player slots.
const flightCues = [[0,0],[7,4],[13,5],[15,4],[21,0],[27,6],[34,1],[37,2],[43,7],[53,0],[54,4],[57,0],[61,3]]
const endings = {
  kalpana: 'Earth through a porthole, with a pillow floating nearby.',
  kalam: 'A seabird glides on outstretched wings.',
  patel: 'Bumi under the patched quilt.',
  butter: 'A trail of buttery footprints leads to a monkey.',
  ganesha: 'Ganesha carries a mango beside Shiva and Parvati.',
  hanuman: 'Hanuman offers Rama’s ring to Sita.',
  lion: 'The free lion touches noses with the mouse.',
  crow: 'The crow drinks from the pot filled with pebbles.',
  firefly: 'Fireflies light the jasmine by the blue gate.',
}
// Mouth corners are anchored in each illustration's 762 × 508 coordinate space.
const mouths = [
  ['translate(349 349) rotate(-17)', 'translate(305 163) rotate(-10) scale(.91)'],
  ['translate(479 330) rotate(-16) scale(.64)', 'translate(275 160) scale(.57)'],
  [],
  [null, 'translate(500 164) rotate(-36) scale(1.34)'],
]

function SpeakingFace({ player, playing, scene, speaker, levels }) {
  const [level, setLevel] = useState(0)
  const anchor = mouths[scene][speaker]
  useEffect(() => {
    if (!playing || !anchor || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // The approved mix was sampled in 1/12-second RMS windows. No microphone or audio routing.
    const timer = setInterval(() => setLevel(Number(levels[Math.floor(player.current.currentTime * 12)]) || 0), 1000 / 12)
    return () => clearInterval(timer)
  }, [playing, player, anchor, levels])
  if (!anchor || !playing || !level) return null
  const depth = speaker ? 5 + level * 1.1 : 17 + level * 1.7
  return <svg className="moon-mouth" viewBox="0 0 762 508" aria-hidden="true">
    <g transform={anchor}>
      <path d={`M-16 0 Q0 6 16 0 Q0 ${depth} -16 0`} fill={speaker ? '#702f24' : '#190f16'}/>
      {!speaker && <ellipse cx="0" cy={depth / 2 - 2} rx="6" ry="2" fill="#b95143"/>}
    </g>
  </svg>
}

const favouritesKey = 'bloom.stories.favourites'
function favourites() {
  try {
    const ids = JSON.parse(localStorage.getItem(favouritesKey))
    if (Array.isArray(ids)) return ids
  } catch { /* private browsing */ }
  return []
}
const discoveries = {
  kalpana: ['orbit', 'How do astronauts stay up?'],
  boat: ['float', 'What floats in water?'],
  socks: ['shadow', 'Make a shadow theatre'],
  lamps: ['shadow', 'Where does a shadow go?'],
}
const bedtime = ['one-moonbeam','train','moth','firefly','dhruva','patel','sudama','lamps','subbu']
const personal = ['Bedtime','Discovery','Favourites','Downloads']
const shelves = ['All', ...personal, 'New', ...new Set(library.map(item => item.category))]
function collection(label, liked, downloads) {
  if (label === 'Bedtime') return bedtime.map(id => library.find(item => item.id === id))
  if (label === 'Discovery') return library.filter(item => item.category === 'Real lives' || discoveries[item.id])
  if (label === 'Favourites') return library.filter(item => liked.includes(item.id))
  if (label === 'Downloads') return library.filter(item => downloads.includes(item.id))
  if (label === 'All') return library
  return library.filter(item => label === 'New' ? item.isNew : item.category === label)
}

// Start anywhere in a category and play each title at most once.
function listeningOrder(first, shelf, group) {
  if (!personal.includes(shelf)) group = collection(first.category)
  if (!group.includes(first)) return [first]
  const index = group.indexOf(first)
  return [...group.slice(index), ...group.slice(0, index)]
}

const autoplayKey = 'bloom.stories.autoplay'
function autoplayPreference() {
  try { return localStorage.getItem(autoplayKey) !== 'off' } catch { return true }
}

// Keep positions on this device. Voice revisions retain the same dialogue cues.
const positionKey = story => 'bloom.stories.position.' + story.audio
function readPosition(story) {
  try {
    let seconds = Number(localStorage.getItem(positionKey(story)))
    const prior = story.previousRecording
    if (!seconds && prior) {
      const oldTime = Number(localStorage.getItem(positionKey(prior)))
      if (oldTime >= 5 && oldTime < prior.duration - 5) {
        const index = prior.starts.findLastIndex(start => start <= oldTime)
        const fraction = (oldTime - prior.starts[index]) /
          ((prior.starts[index + 1] ?? prior.duration) - prior.starts[index])
        const start = story.starts[index]
        seconds = start + fraction * ((story.starts[index + 1] ?? story.duration) - start)
      }
    }
    return seconds >= 5 && seconds < story.duration - 5 ? seconds : 0
  } catch { return 0 }
}

function tonight() {
  let last
  try { last = localStorage.getItem('bloom.stories.last') } catch { /* private browsing */ }
  const previous = library.find(item => item.id === last)
  if (previous && readPosition(previous)) return previous
  const day = new Date()
  const index = Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000) % library.length
  return library[index] === previous ? library[(index + 1) % library.length] : library[index]
}

export default function BloomStories() {
  const params = new URLSearchParams(window.location.search)
  const id = params.get('story')
  const shelf = shelves.find(label => label === params.get('shelf')) || 'All'
  const [downloads, setDownloads] = useState(null)
  const [liked, setLiked] = useState(favourites)
  useEffect(() => {
    function refresh() {
      setLiked(favourites())
      downloaded(library).then(setDownloads).catch(() => setDownloads([]))
    }
    refresh()
    window.addEventListener('pageshow', refresh)
    return () => window.removeEventListener('pageshow', refresh)
  }, [])
  const items = label => collection(label, liked, downloads || [])
  const visible = items(shelf)
  // Keep the legacy-safe entry path while browsing and returning from a story.
  const path = window.location.pathname
  const shelfUrl = label => label === 'All' ? path : path + '?shelf=' + encodeURIComponent(label)
  const [{pick}, setPick] = useState(() => ({ pick: tonight() }))
  useEffect(() => {
    const refresh = () => setPick({ pick: tonight() })
    window.addEventListener('pageshow', refresh)
    return () => window.removeEventListener('pageshow', refresh)
  }, [])
  const progress = readPosition(pick)
  const selected = library.find(item => item.id === id)
  useEffect(() => { if (!selected) document.title = 'Bloom Stories' }, [selected])
  if (selected && shelf === 'Downloads' && !downloads) return <main className="bedtime-shelf">Checking downloads…</main>
  if (selected) return <StoryPlayer group={visible} liked={liked} setLiked={setLiked} downloads={downloads || []} setDownloads={setDownloads} initialStory={selected} back={shelfUrl(shelf)} shelf={shelf}/>
  return <main className="bedtime-shelf">
    <header><a href={path.startsWith('/blog/') ? '/blog/bloom/' : '/'} className="inline-flex items-center min-h-[44px]">‹ &nbsp; Bloom Juniors</a><br/><span>✦ &nbsp; Bloom Stories</span><h1>Tonight with Bumi &amp; Nani</h1></header>
    {shelf === 'All' && <a className="bedtime-pick" href={path + '?story=' + pick.id}>
      <img alt="" src={'/stories/' + (pick === moon ? 'moon-window' : pick.id) + '.webp'}/>
      <div>
        <span>{progress ? 'Keep listening' : 'Tonight’s pick'}</span>
        <h2>{pick.title}</h2>
        <b>{progress ? 'Continue from ' + clock(progress) : 'Open story · ' + clock(pick.duration)} <i aria-hidden="true">→</i></b>
      </div>
    </a>}
    <nav className="bedtime-categories" aria-label="Story collections">
      {shelves.map(label => <a key={label} href={shelfUrl(label)} aria-current={shelf === label ? 'page' : undefined}>
        {label}<small aria-hidden="true">{items(label).length}</small>
      </a>)}
    </nav>
    {shelf !== 'All' && <p className="shelf-summary">
      {visible.length} {shelf === 'New' ? 'new stories' : 'stories'} · <a href={path}>See all {library.length} stories</a>
    </p>}
    {shelf === 'Bedtime' && <p className="shelf-summary">Quiet stories for winding down. Set a sleep timer in Settings.</p>}
    {!visible.length && personal.includes(shelf) && <p className="shelf-summary">{shelf === 'Downloads' ? 'Open a story and choose Settings → Download for offline.' : 'Open a story and tap Settings → ♡ Favourite.'}</p>}
    {shelf === 'Discovery' && <aside className="tomorrow">
      <h2>Tonight’s story, tomorrow’s discovery</h2>
      <p>When you’re ready, try a Bloom Learning activity. No account needed.</p>
      <div>{Object.entries(discoveries).map(([key,[route,text]]) =>
        <a key={key} href={'/play/' + route}><small>{library.find(item => item.id === key).title}</small>{text} →</a>)}</div>
    </aside>}
    <div className="bedtime-books">
      {visible.map(item => <a key={item.id} href={path + '?story=' + item.id + (shelf === 'All' ? '' : '&shelf=' + encodeURIComponent(shelf))}>
        <img width="504" height="333" loading="lazy" src={'/stories/' + (item === moon ? 'moon-window' : item.id) + '.webp'} alt=""/>
        <span>{item.category} · {clock(item.duration)}</span>
        <h2>{item.title}</h2>
      </a>)}
    </div>
  </main>
}

function StoryPlayer({ initialStory, back, shelf, group, liked, setLiked, downloads, setDownloads }) {
  const [order] = useState(() => listeningOrder(initialStory, shelf, group))
  const [index, setIndex] = useState(0)
  const [autoplay, setAutoplay] = useState(autoplayPreference)
  const story = order[index]
  const next = order[index + 1]
  useEffect(() => { document.title = story.title + ' · Bloom Stories' }, [story])
  function changeAutoplay() {
    setAutoplay(!autoplay)
    try { localStorage.setItem(autoplayKey, autoplay ? 'off' : 'on') } catch { /* session only */ }
  }
  const { id, title, starts, levels } = story
  // Keep stable HTTP sources across the queue. The worker serves downloaded
  // ranges locally. If a media backend skips the worker, try a local file.
  const [audioUrl, setAudioUrl] = useState(() => track(story))
  useEffect(() => () => {
    if (audioUrl.startsWith('blob:')) URL.revokeObjectURL(audioUrl)
  }, [audioUrl])
  const scenes = story === moon ? moonScenes : [
    moonScenes[0], [id, story.alt], [id + '-end', story.ending || endings[id]], moonScenes[3],
    ...(id === 'kalpana' ? flightScenes : []),
  ]
  const picture = name => '/stories/' + (name.startsWith(id) ? name : 'moon-' + name) + '.webp'
  const player = useRef(null)
  const controls = useListening(player, story, seek)
  const [message, setMessage] = useState({})
  function toggleFavourite() {
    const ids = liked.includes(id) ? liked.filter(key => key !== id) : [...liked, id]
    setLiked(ids)
    try { localStorage.setItem(favouritesKey, JSON.stringify(ids)) }
    catch { setMessage({id, text:'Favourites only available this visit.'}) }
  }
  async function download() {
    setMessage({id, text:'Downloading…'})
    try {
      await setDownload(story, downloads.includes(id))
      setDownloads(await downloaded(library))
      setMessage({})
    } catch {
      setMessage({id, text:'Could not update downloads. Check your connection and storage, then reopen Stories.'})
    }
  }
  const [bookmark, setBookmark] = useState(() => readPosition(story))
  const restored = useRef(false)
  const saved = useRef(-1)
  const queuedTime = useRef(null)
  function savePosition(audio, force = false) {
    if (!restored.current || !Number.isFinite(audio.duration)) return
    const position = Math.floor(queuedTime.current ?? audio.currentTime)
    if (!force && Math.abs(saved.current - position) < 5) return
    saved.current = position
    try {
      if (audio.ended || position < 5 || position >= story.duration - 5) {
        localStorage.removeItem(positionKey(story))
      } else {
        localStorage.setItem(positionKey(story), String(position))
      }
      if (story.previousRecording) localStorage.removeItem(positionKey(story.previousRecording))
      if (position >= 5 || audio.ended) localStorage.setItem('bloom.stories.last', story.id)
    } catch { /* playback also works without storage */ }
  }
  useEffect(() => {
    const audio = player.current
    const save = () => savePosition(audio, true)
    window.addEventListener('pagehide', save)
    return () => window.removeEventListener('pagehide', save)
  }, [story])
  function seek(seconds) {
    const audio = player.current
    const target = Math.max(0, Math.min(seconds, audio.duration))
    // Overlapping range requests can stall mobile playback. Keep the latest
    // requested position visible and finish the current seek before the next.
    if (audio.seeking) queuedTime.current = target
    else {
      queuedTime.current = null
      audio.currentTime = target
    }
    setElapsed(target)
    setEnded(false)
    savePosition(audio, true)
  }
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [ended, setEnded] = useState(false)
  const [dialogue, setDialogue] = useState(true)
  const cue = starts.findLastIndex(time => time <= elapsed)
  const speaker = story.speakers[cue]
  const turn = story.turns[cue]
  // Follow the recording even after seeking, pausing or returning from the lock screen.
  const first = id === 'butter' ? 2 : 1
  const scene = id === 'kalpana'
    ? (!playing && elapsed === 0 ? 1 : flightCues.findLast(([start]) => start <= turn)[1])
    : story === moon
    ? (turn < 2 ? 0 : turn < 5 ? 1 : turn < 10 ? 2 : turn < 15 ? 0 : 3)
    : (!playing && elapsed === 0 ? 1 : turn < 2 ? 0 : turn < (story.changeAt ?? secondPictureTurn[id]) ? first : turn < story.turns.at(-1) ? 3 - first : 3)

  function advance() {
    if (!next) return
    controls.manualPlay()
    const audio = player.current
    savePosition(audio, true)
    restored.current = false
    saved.current = -1
    queuedTime.current = null
    // Keep the element the listener already started, including on mobile Safari.
    // Commit its new source before requesting playback in this same event.
    flushSync(() => {
      setAudioUrl(track(next))
      setIndex(index + 1)
      setBookmark(readPosition(next))
      setElapsed(0)
      setDuration(0)
      setEnded(false)
      setPlaying(false)
      setFailed(false)
    })
    const url = new URL(window.location.href)
    url.searchParams.set('story', next.id)
    history.replaceState(history.state, '', url)
    audio.play().catch(error => {
      if (error.name !== 'AbortError' && error.name !== 'NotAllowedError') setFailed(true)
    })
  }

  async function toggle() {
    const audio = player.current
    if (!audio.paused) return audio.pause()
    controls.manualPlay()
    if (failed) { queuedTime.current = null; audio.load() }
    setFailed(false)
    try {
      await audio.play()
    } catch (error) {
      if (error.name !== 'AbortError') setFailed(true)
    }
  }

  return <main className="bloom-listen">
    <section aria-labelledby="moon-title" style={{backgroundImage: `url(${picture(scenes[scene][0])})`}}>
      <header><a href={back}>‹ &nbsp; {shelf === 'All' ? 'All stories' : 'Back'}</a>
        <button className="story-auto" aria-label="Play next automatically" aria-pressed={autoplay} onClick={changeAutoplay}>
          Autoplay {autoplay ? 'on' : 'off'}
        </button>
        <StorySettings controls={controls} favourite={liked.includes(id)} toggleFavourite={toggleFavourite}
          saved={downloads.includes(id)} download={download} status={message.id === id ? message.text : ''}
          dialogue={dialogue} setDialogue={setDialogue}/>
      </header>
      <div className="moon-art" data-picture={scenes[scene][0]}>
        {scenes.map(([name, description], i) =>
          <img key={name} src={picture(name)} width="762" height="508"
            alt={description} aria-hidden={scene !== i}
            onError={event => {
              const img = event.currentTarget
              if (img.src.endsWith('.webp')) {
                img.src = '/stories/moonbeam.svg'
                img.alt = 'A red flower beneath the moon.'
              }
            }}/>
        )}
        {speaker !== 'Narrator' && (story === moon || scene === 0 || scene === 3) &&
          <SpeakingFace key={cue} player={player} playing={playing} scene={scene} speaker={speaker === 'Bumi' ? 0 : 1} levels={levels}/>}
      </div>
      <div className="moon-controls">
        <div className="moon-caption">
          <h1 id="moon-title" className={dialogue && !ended && (playing || elapsed > 0) ? 'sr-only' : ''}>{title}</h1>
          {dialogue && !ended && (playing || elapsed > 0) &&
            <p><strong>{speaker}</strong> {story.words[cue]}</p>}
        </div>
        <audio ref={player} preload="metadata" src={audioUrl}
          onLoadedMetadata={e => {
            const audio = e.currentTarget
            controls.applyRate()
            setDuration(audio.duration)
            if (!restored.current && bookmark) {
              audio.currentTime = bookmark
              setElapsed(bookmark)
            }
            restored.current = true
          }}
          onSeeked={e => {
            const target = queuedTime.current
            queuedTime.current = null
            if (target !== null && Math.abs(target - e.currentTarget.currentTime) > 0.05) seek(target)
          }}
          onTimeUpdate={e => { controls.check(); setElapsed(queuedTime.current ?? e.currentTarget.currentTime); if (!e.currentTarget.paused) savePosition(e.currentTarget) }}
          onPlaying={() => { if (controls.check()) { player.current.pause(); return } setPlaying(true); setEnded(false) }}
          onPause={e => { setPlaying(false); savePosition(e.currentTarget, true) }}
          onEnded={e => {
            if (!controls.check(true) && autoplay && next && (navigator.onLine || downloads.includes(next.id))) return advance()
            setEnded(true)
            setPlaying(false)
            savePosition(e.currentTarget, true)
          }}
          onError={async event => {
            const audio = event.currentTarget
            const resume = !audio.paused
            if (!audioUrl.startsWith('blob:')) {
              const url = await localRecording(story)
              if (url.startsWith('blob:')) {
                if (player.current !== audio || audio.getAttribute('src') !== audioUrl) {
                  URL.revokeObjectURL(url)
                  return
                }
                flushSync(() => { setAudioUrl(url); setFailed(false) })
                if (resume && !controls.check()) audio.play().catch(() => setPlaying(false))
                return
              }
            }
            if (player.current === audio && audio.getAttribute('src') === audioUrl) {
              setFailed(true)
              setPlaying(false)
            }
          }}/>
        <div className="moon-progress">
          <span>{clock(elapsed)}</span>
          <input type="range" aria-label="Story position" aria-valuetext={clock(elapsed)} min="0" max={duration} step="0.1" value={elapsed}
            disabled={!duration} onChange={e => seek(e.target.valueAsNumber)}/>
          <span>{duration ? clock(duration) : '–:––'}</span>
        </div>
        <div className="moon-transport">
          <button aria-label="Back 10 seconds" disabled={!duration} onClick={() => seek((queuedTime.current ?? player.current.currentTime) - 10)}>−10</button>
          <button className="moon-play" onClick={toggle}><span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
          {failed ? 'Try again' : playing ? 'Pause' : ended ? 'Play again' : elapsed > 0 ? 'Resume' : 'Play story'}
          </button>
          <button aria-label="Forward 10 seconds" disabled={!duration} onClick={() => seek((queuedTime.current ?? player.current.currentTime) + 10)}>+10</button>
        </div>
        <div className="story-queue">
          {next ? <button onClick={advance} aria-label={'Play next: ' + next.title}>
            <span>{personal.includes(shelf) ? shelf : story.category} · Next</span>
            <strong>{next.title}</strong>
            <span aria-hidden="true">→</span>
          </button> : <span>Last story · {personal.includes(shelf) ? shelf : story.category}</span>}
        </div>
        {failed && <p role="alert">Audio unavailable. You can still read the story below.</p>}
      </div>
    </section>
    <footer>
      {bookmark > 0 && <button className="moon-restart" disabled={!duration} onClick={() => seek(0)}>Start from beginning</button>}
      <details><summary>Read along</summary>
        {story.words.map((text,i) => <p key={i}><strong>{story.speakers[i]}</strong> {text}</p>)}
      </details>
      <a href={audioUrl} download={title + '.mp3'}>Save audio</a>
    </footer>
  </main>
}
