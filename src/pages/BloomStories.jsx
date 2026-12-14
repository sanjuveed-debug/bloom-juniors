import { useEffect, useRef, useState } from 'react'
import script from './one-moonbeam.txt?raw'
import moonLevels from './moonbeam-levels.txt?raw'
import tales from './bedtime-library.json'
import './bloom-stories.css'

const moonScenes = [
  ['window', 'Bumi points to the full moon as Nani holds the curtain open.'],
  ['walk', 'Bumi runs ahead of Nani under a mango tree on their moonlit walk home.'],
  ['flower', 'Bumi and Nani see the moon perched like a hat above a red flower.'],
  ['sleep', 'Nani tucks a sleeping Bumi under a blue quilt in a shaft of moonlight.'],
]

const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')

const moon = {
  id: 'one-moonbeam', title: 'One Moonbeam', category: 'Bumi originals', duration: 88,
  words: script.trim().split(/\r?\n\r?\n/).map(line => line.split(': ')[1]),
  starts: [0, 4.07, 7.23, 12.64, 16.77, 25.47, 33.69, 38.56, 42.78, 48.32, 60.43, 63.61, 68.56, 73.90, 75.39, 79.63],
  levels: moonLevels,
}
const library = [...tales, moon]
const secondPictureTurn = { kalpana: 9, kalam: 7, patel: 11, butter: 9, ganesha: 9, hanuman: 11, lion: 11, crow: 11, firefly: 9 }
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

export default function BloomStories() {
  const id = new URLSearchParams(window.location.search).get('story')
  const selected = library.find(item => item.id === id)
  useEffect(() => { document.title = selected ? selected.title + ' · Bloom Stories' : 'Bloom Stories' }, [selected])
  if (selected) return <StoryPlayer story={selected}/>
  return <main className="bedtime-shelf">
    <header><span>✦ &nbsp; Bloom Stories</span><h1>Tonight with Bumi &amp; Nani</h1></header>
    <div className="bedtime-books">
      {library.map(item => <a key={item.id} href={'/stories?story=' + item.id}>
        <img width="504" height="333" src={'/stories/' + (item === moon ? 'moon-window' : item.id) + '.webp'} alt=""/>
        <span>{item.category} · {clock(item.duration)}</span>
        <h2>{item.title}</h2>
      </a>)}
    </div>
  </main>
}

function StoryPlayer({ story }) {
  const { id, title, starts, levels } = story
  const audioUrl = '/stories/' + (story === moon ? 'one-moonbeam-v1' : id) + '.mp3'
  const scenes = story === moon ? moonScenes : [
    moonScenes[0], [id, story.alt], [id + '-end', endings[id]], moonScenes[3],
  ]
  const picture = name => '/stories/' + (name.startsWith(id) ? name : 'moon-' + name) + '.webp'
  const player = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [ended, setEnded] = useState(false)
  const [dialogue, setDialogue] = useState(true)
  const turn = starts.findLastIndex(time => time <= elapsed)
  const speaker = turn % 2 ? 'Nani' : 'Bumi'
  // Follow the recording even after seeking, pausing or returning from the lock screen.
  const first = id === 'butter' ? 2 : 1
  const scene = story === moon
    ? (turn < 2 ? 0 : turn < 5 ? 1 : turn < 10 ? 2 : turn < 15 ? 0 : 3)
    : (!playing && elapsed === 0 ? 1 : turn < 2 ? 0 : turn < secondPictureTurn[id] ? first : turn < starts.length - 1 ? 3 - first : 3)

  async function toggle() {
    const audio = player.current
    if (!audio.paused) return audio.pause()
    if (failed) audio.load()
    setFailed(false)
    try {
      await audio.play()
    } catch (error) {
      if (error.name !== 'AbortError') setFailed(true)
    }
  }

  return <main className="bloom-listen">
    <section aria-labelledby="moon-title" style={{backgroundImage: `url(${picture(scenes[scene][0])})`}}>
      <header><a href="/stories">‹ &nbsp; All stories</a>
        <button aria-pressed={dialogue} onClick={() => setDialogue(!dialogue)}>Dialogue {dialogue ? 'on' : 'off'}</button>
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
        {(story === moon || scene === 0 || scene === 3) &&
          <SpeakingFace key={turn} player={player} playing={playing} scene={scene} speaker={turn % 2} levels={levels}/>}
      </div>
      <div className="moon-controls">
        <div className="moon-caption">
          <h1 id="moon-title" className={dialogue && !ended && (playing || elapsed > 0) ? 'sr-only' : ''}>{title}</h1>
          {dialogue && !ended && (playing || elapsed > 0) &&
            <p><strong>{speaker}</strong> {story.words[turn]}</p>}
        </div>
        <audio ref={player} preload="metadata" src={audioUrl}
          onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
          onTimeUpdate={e => setElapsed(e.currentTarget.currentTime)}
          onPlaying={() => { setPlaying(true); setEnded(false) }}
          onPause={() => setPlaying(false)}
          onEnded={() => { setEnded(true); setPlaying(false) }}
          onError={() => { setFailed(true); setPlaying(false) }}/>
        <div className="moon-progress">
          <span>{clock(elapsed)}</span>
          <input type="range" aria-label="Story position" aria-valuetext={clock(elapsed)} min="0" max={duration} step="0.1" value={elapsed}
            disabled={!duration} onChange={e => { player.current.currentTime = e.target.valueAsNumber; setEnded(false) }}/>
          <span>{duration ? clock(duration) : '–:––'}</span>
        </div>
        <button onClick={toggle}><span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
          {failed ? 'Try again' : playing ? 'Pause' : ended ? 'Play again' : elapsed > 0 ? 'Resume' : 'Play story'}
        </button>
        {failed && <p role="alert">Audio unavailable. You can still read the story below.</p>}
      </div>
    </section>
    <footer>
      <details><summary>Read along</summary>
        {story.words.map((text,i) => <p key={i}><strong>{i % 2 ? 'Nani' : 'Bumi'}</strong> {text}</p>)}
      </details>
      <a href={audioUrl} download={title + '.mp3'}>Save audio</a>
    </footer>
  </main>
}
