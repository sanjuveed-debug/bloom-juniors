import { useEffect, useRef, useState } from 'react'
import './families.css'
import library from './bedtime-library.json'

const featured = ['butter', 'kalam', 'train', 'hare'].map(id => library.find(book => book.id === id))
const durationLabel = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')

export function StoryShelf() {
  return <section className="family-shelf" aria-labelledby="family-stories">
    <h2 id="family-stories">Bloom Stories</h2>
    <p>Join Bumi and Nani for an illustrated bedtime story. Listen in English without an account.</p>
    <div className="family-covers">
      {featured.map(book => <article key={book.id}>
        <a className="family-book" href={'/stories?story=' + book.id}>
          <img loading="lazy" width="762" height="508" src={'/stories/' + book.id + '.webp'} alt=""/>
          <span>{durationLabel(book.duration)}</span>
          <h3>{book.title}</h3>
        </a>
        <a className="family-category" href={'/stories?shelf=' + encodeURIComponent(book.category)}>{book.category} →</a>
      </article>)}
    </div>
    <a className="family-library" href="/stories">Explore all {library.length} stories →</a>
  </section>
}

const pairs = [
  { id:'kalpana', theme:'Space', title:'Kalpana’s Window', duration:'10:06', sample:32,
    intro:'A tap at the window sends Bumi and Nani into the story of Kalpana Chawla, the first Indian-born woman in space.',
    question:'Why doesn’t a spaceship fall?', activity:'orbit', action:'Try the orbit experiment',
    home:'Roll a ball across the floor. What makes it change direction? Now see what gravity does to a spaceship.' },
  { id:'socks', theme:'Shadows', title:'The Midnight Sock Theatre', duration:'8:00', sample:26,
    intro:'A thirsty striped sock introduces himself as Professor Stripe. Nani has a pretty good idea who’s hiding inside.',
    question:'Can a little sock make a giant shadow?', activity:'shadow', action:'Open the shadow theatre',
    home:'Shine a torch at a wall. Move a sock closer to the torch and see how big its shadow gets.' },
  { id:'boat', theme:'Water', title:'The Post Office in a Puddle', duration:'7:01', sample:32,
    intro:'Bumi spots a tiny door under a leaf. Does anyone send letters there? A puddle is a long way across when you’re that small.',
    question:'What would carry a letter across a puddle?', activity:'float', action:'Try the water lab',
    home:'Fold a paper boat together. In a shallow bowl of water, see how many leaves it can carry.' },
]

export function Sample({story = pairs[0], compact = false}) {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const player = audio.current
    const pause = () => player.pause()
    window.addEventListener('pagehide', pause)
    return () => { pause(); window.removeEventListener('pagehide', pause) }
  }, [])
  return <>
    <audio ref={audio} preload="none" src={'/family-samples/' + story.id + '.mp3'}
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}/>
    <button className="family-listen" onClick={() => {
      const player = audio.current
      setFailed(false)
      if (!player.paused) return player.pause()
      player.play().catch(error => { if (error.name !== 'AbortError') setFailed(true) })
    }}>{compact ? <>
      <span className="listen-icon" aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
      <span><b>{story.title}</b><small>{playing ? 'Pause preview' : 'Hear a preview'} · {story.sample}s</small></span>
      <span className="listen-wave" aria-hidden="true" data-playing={playing}>{[9,17,26,15,22,10,18,7].map((height,i)=><i key={i} style={{height,animationDelay:(i*-.18)+'s'}}/>)}</span>
    </> : <>{playing ? 'Ⅱ  Pause sample' : '▶  Hear a sample'} · {story.sample}s</>}</button>
    {failed && <p role="status">Sample unavailable. Try the full story below.</p>}
  </>
}

export default function Families() {
  const [story, choose] = useState(pairs[0])
  useEffect(() => { document.title = 'Bloom Juniors for Families' }, [])
  return <main className="family-page">
    <header><a href="/"><img alt="" src="/bloom-v3-192.png" width="40" height="40"/>Bloom Juniors</a><a href="/stories">Bloom Stories →</a></header>
    <div className="family-wrap">
      <h1>A story tonight.<br/><em>A discovery tomorrow.</em></h1>
      <p>Listen together at bedtime. Follow your child’s questions the next day.</p>
      <div className="family-topics" role="group" aria-label="Choose a story theme">
        {pairs.map(pair => <button key={pair.id} aria-pressed={story === pair} onClick={() => choose(pair)}>{pair.theme}</button>)}
      </div>
      <section className="family-night" aria-label="Tonight’s story">
        <img src={'/stories/' + story.id + '.webp'} alt="" width="762" height="508"/>
        <div>
          <small>Tonight · Bloom Stories · {story.duration}</small>
          <h2>{story.title}</h2>
          <p>{story.intro}</p>
          <Sample key={story.id} story={story}/>
          <a href={'/stories?story=' + story.id}>Open the full story →</a>
        </div>
      </section>
      <section className="family-day">
        <div><small>Tomorrow · Bloom Learning</small><h2>{story.question}</h2>
          <a href={'/play/' + story.activity}>{story.action} →</a></div>
        <div><strong>Try it away from the screen</strong><p>{story.home}</p></div>
      </section>
      <StoryShelf/>
      <section className="family-help">
        <h2>For grown-ups</h2>
        <details><summary>How do I stop after one story?</summary>Open a story, tap Settings and choose Stop after story. You can also turn Autoplay off.</details>
        <details><summary>How do I save a story for a trip?</summary>While online, open the story and choose Settings → Download for offline. Check the Downloads shelf on the same device before you leave.</details>
        <details><summary>How do I put Bloom on my iPhone?</summary>Open <a href="/">Bloom Juniors</a> in Safari. Tap Share, then Add to Home Screen. Turn on <strong>Open as Web App</strong> before tapping Add. Launch Bloom from the new icon.</details>
      </section>
      <footer><a href="/stories">Bloom Stories</a><a href="/learning">Bloom Learning</a><a href="/blog/">Parent guides</a><a href="/privacy">Privacy</a></footer>
    </div>
  </main>
}
