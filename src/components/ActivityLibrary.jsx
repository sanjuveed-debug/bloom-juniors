import { useEffect, useRef, useState } from 'react'
import BloomLogo from './BloomLogo.jsx'
import ActivityArtwork from './ActivityArtwork.jsx'
import YaagviCharacter from './YaagviCharacter.jsx'
import { useSpeech } from '../hooks/useSpeech.js'
import { FOUNDATION_MODULE_CATALOG } from '../utils/foundationRecommendations.js'
import { isFaithContentAvailable } from '../utils/foundationProfile.js'
import { getMissionTrail } from '../utils/bumiMissions.js'
import './simple-child-home.css'
import './activity-library.css'

const IDEAS = {
  phonics: 'Listen and find a sound.', math: 'Count a little collection.',
  tricky: 'Match a word. Light your sky.', story: 'Watch, listen, and help Bumi explore.',
  logic: 'Plan a path. Try it out.', worldgk: 'Explore places around the world.',
  planets: 'Discover our solar system.', anatomy: 'Explore how your body works.',
  sacred: 'Discover beliefs and traditions.', davinci: 'Explore pictures and patterns.',
  shop: 'Choose what to buy and count your coins.',
  alphabet: 'Listen and find a letter.', numbers: 'Count a little collection.',
  shapes: 'Find the matching shape.', colours: 'Spot colours all around you.',
  animals: 'Meet an animal. Find its name.', fruits: 'Discover what grows on trees.',
  bodyparts: 'Find the parts that help you move.',
  timestables: 'Match a multiplication to its answer.', fractions: 'Explore equal parts of a whole.',
  wordproblems: 'Use numbers to solve a little puzzle.', reading: 'Read a passage. Think about its meaning.',
  spelling: 'Listen and build a word.', grammar: 'Explore how words work together.',
  science: 'Ask a question about the world.', worldmap: 'Explore places around the world.',
  spirituality: 'Discover beliefs and traditions.', piggybank: 'Explore saving and spending.',
  exercise: 'Stand up and move your body.',
  'bumi-missions': 'Build, grow, solve a mystery and help Bumi. Your next mission stays saved.',
}

export default function ActivityLibrary({ ageGroup, progress, onLaunch, onHome, onGuided, onParents }) {
  const { speak, stopSpeaking, primeSpeech } = useSpeech()
  const heading = useRef(null)
  const [page, setPage] = useState(0)
  useEffect(() => { heading.current?.focus({ preventScroll: true }); window.scrollTo(0, 0) }, [page])
  const activities = [{id:'bumi-missions',label:'Bumi’s next adventures'},...FOUNDATION_MODULE_CATALOG[ageGroup].filter(item => !item.sensitive ||
    isFaithContentAvailable(progress))]
  const leave = action => { stopSpeaking(); action() }
  return <div className="child-home activity-library">
    <header className="child-header">
      <div className="child-logo"><BloomLogo /></div>
      <div className="activity-library-nav">
        <button onClick={() => leave(onHome)}>Home</button>
        {onParents && <button onClick={() => leave(onParents)}>Parents</button>}
      </div>
    </header>
    <main className="child-main">
      <div className="activity-library-welcome">
        <div><p className="child-eyebrow">CHOOSE AN ADVENTURE</p><h1 ref={heading} tabIndex={-1}>What shall we try?</h1><p>Tap a picture to play. Tap Hear to listen.</p></div>
        <div aria-hidden="true"><YaagviCharacter state="wave" autoIdle={1600} size={100} /></div>
      </div>
      <div className="child-library">
        {activities.slice(page * 6, (page + 1) * 6).map(item => <article className="child-activity" key={item.id}>
          <button className="activity-library-open" aria-label={`Play ${item.label}`} onClick={() => leave(() => onLaunch(item.id))}>
            <div className="child-tile-art"><ActivityArtwork id={item.id} /></div>
            <div className="child-tile-label"><h2>{item.label}</h2><span>{item.id==='bumi-missions'?`${getMissionTrail(progress,ageGroup).completed} of ${getMissionTrail(progress,ageGroup).total} missions explored. ${IDEAS[item.id]}`:IDEAS[item.id]}</span></div>
          </button>
          <button className="activity-library-hear" aria-label={`Hear about ${item.label}`} onClick={() => { primeSpeech(); speak(`${item.label}. ${IDEAS[item.id]} Tap the picture to play.`) }}>Hear <span aria-hidden="true">♫</span></button>
        </article>)}
      </div>
      <nav className="child-explore-pages" aria-label="Activity pages"><button disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous pictures</button><span>{page + 1} / {Math.ceil(activities.length / 6)}</span><button disabled={(page + 1) * 6 >= activities.length} onClick={() => setPage(p => p + 1)}>More pictures</button></nav>
      <div className="activity-library-guided"><p>Want a path to follow, maps and more games?</p><button onClick={() => leave(onGuided)}>Guided adventures <span aria-hidden="true">→</span></button></div>
    </main>
  </div>
}
