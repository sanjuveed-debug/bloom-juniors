import BloomLogo from '../components/BloomLogo.jsx'
import HeroBumi from '../components/HeroBumi.jsx'
import ActivityArtwork from '../components/ActivityArtwork.jsx'
import StoryShadowStage from '../components/StoryShadowStage.jsx'
import AppUpdateNotice from '../components/AppUpdateNotice.jsx'
import { trackEvent } from '../utils/analytics.js'
import './public-landing.css'

const adventures = [
  { id: 'story', href: '/play/story', subject: 'WATCH, LISTEN & PLAY', title: 'Bumi and the Giant Shadow.', copy: 'Step into an animated story. Help Bumi discover how a tiny paper rabbit makes an enormous shadow.', action: 'Open Bumi’s story' },
  { id: 'picnic', href: '/play', subject: 'COUNT & SHARE', title: 'A place for everyone.', copy: 'Help Bumi share the picnic snacks. Can everyone get one?', action: 'Play the picnic' },
  { id: 'float-discovery', href: '/play/float', subject: 'PREDICT & DISCOVER', title: 'Will it float?', copy: 'Make a prediction, try the water lab and notice what happens.', action: 'Try the water lab' },
  { id: 'shadow-discovery', href: '/play/shadow', subject: 'LIGHT & SHADOW', title: 'Make a little shadow.', copy: 'Move the light. Watch the shadow. What could change next?', action: 'Explore shadows' },
  { id: 'mental-maths', sample: 'maths', href: '/play/maths', subject: 'THINK WITH NUMBERS', title: 'How many altogether?', copy: 'Look at two little groups, hide them, then work it out in your head.', action: 'Try mental maths' },
  { id: 'mixing-lab', sample: 'mix', href: '/play/mix', subject: 'MIX & WATCH', title: 'What happens when we mix them?', copy: 'Predict, pour, and watch five little reactions fizz, foam and cloud.', action: 'Open the mixing lab' },
]


export default function PublicLanding({ onGetStarted, onSignIn }) {
  const closeMenu = event => event.currentTarget.closest('details')?.removeAttribute('open')
  const playStory = () => trackEvent('sample_cta_click', { sample: 'story', placement: 'homepage_hero' })
  return <div className="bloom-public" data-design="bloom-playful-discoveries">
    <a className="public-skip" href="#main">Skip to content</a>
    <header className="public-nav">
      <a className="public-brand" href="/" aria-label="Bloom Juniors home"><BloomLogo /></a>
      <nav className="public-desktop-nav" aria-label="Main navigation"><a href="#adventures">The adventures</a><a href="#families">For parents</a><a href="/blog/">Parent guides</a></nav>
      <button className="public-sign-in" onClick={onSignIn}>Sign in <span aria-hidden="true">↗</span></button>
      <details className="public-mobile-menu" onKeyDown={event => { if (event.key === 'Escape') { event.currentTarget.removeAttribute('open'); event.currentTarget.querySelector('summary').focus() } }}>
        <summary>Menu <span aria-hidden="true">☰</span></summary>
        <nav aria-label="Mobile navigation"><a href="#adventures" onClick={closeMenu}>The adventures</a><a href="#families" onClick={closeMenu}>For parents</a><a href="/blog/">Parent guides</a></nav>
      </details>
    </header>
    <AppUpdateNotice />
    <main id="main" tabIndex={-1}>
      <section className="public-hero" aria-labelledby="public-title">
        <div className="public-hero-copy">
          <p className="public-eyebrow"><span className="public-live-dot" aria-hidden="true"/> A LITTLE WONDER. A LOT OF DISCOVERY.</p>
          <h1 id="public-title">Small wonders.<br/><em>Big little minds.</em></h1>
          <p className="public-intro">Stories to step into. Ideas to try out. A playful world of sounds, numbers and discoveries for curious children aged <span className="public-age-range">3–9.</span></p>
          <div className="public-actions"><a className="public-primary" href="/play/story" onClick={playStory}><span aria-hidden="true">▶</span> Play a free story <span aria-hidden="true">↗</span></a><a className="public-text-link" href="#adventures">See all adventures <span aria-hidden="true">↓</span></a></div>
          <p className="public-note"><span aria-hidden="true">✓</span> No account needed. Just a little curiosity.</p>
        </div>
        <div className="public-hero-art">
          <span className="public-hero-sticker" aria-hidden="true"><img src="/landing/3dicons/bulb.webp" alt="" width="96" height="96"/>What if…?</span>
          <div className="public-theatre">
            <div className="public-theatre-top"><span className="public-eyebrow">BUMI’S LITTLE THEATRE</span><span>01 / LIGHT & SHADOW</span></div>
            <StoryShadowStage position={100} preview/>
            <div className="public-theatre-caption"><div><p className="public-eyebrow">A STORY TO WATCH, LISTEN & PLAY</p><h2>A tiny rabbit.<br/>An enormous surprise.</h2></div><span className="public-age-pill">Ages 4–6</span></div>
          </div>
          <p className="public-preview-note">A peek inside a real Bloom adventure <span aria-hidden="true">↖</span></p>
        </div>
      </section>
      <div className="public-discovery-strip" aria-label="Ways to discover"><span>Little moments.<br/><strong>Real discoveries.</strong></span><p><span aria-hidden="true">✦</span> Watch a story</p><p><span aria-hidden="true">◒</span> Try an idea</p><p><span aria-hidden="true">↗</span> Take it into the world</p></div>
      <section className="public-adventures" id="adventures" aria-labelledby="adventure-title">
        <div className="public-section-heading"><div><p className="public-eyebrow">FOLLOW THAT “WHAT IF?”</p><h2 id="adventure-title">What shall we discover?</h2></div><p>Pick a picture. Try an adventure.<br/>See where their curiosity takes them.</p></div>
        <div className="public-adventure-grid">{adventures.map((item,index) => <a className="public-adventure" data-adventure={item.id} key={item.id} href={item.href} onClick={() => trackEvent('sample_cta_click', { sample: item.sample || item.id.replace('-discovery', ''), placement: 'homepage_card' })}>
          <div className="public-card-art"><span className="public-card-number" aria-hidden="true">0{index+1}</span>{item.id === 'story' ? <StoryShadowStage position={100} preview/> : <ActivityArtwork id={item.id}/>}</div>
          <div className="public-card-copy"><p className="public-eyebrow">{item.subject}</p><h3>{item.title}</h3><p>{item.copy}</p><span className="public-card-action">{item.action} <span aria-hidden="true">↗</span></span></div>
        </a>)}</div>
      </section>
      <section className="public-ages" aria-labelledby="age-title">
        <div className="public-section-heading"><div><p className="public-eyebrow">A LITTLE ROOM TO GROW</p><h2 id="age-title">Their age. Their pace.<br/>Their next big “aha!”</h2></div><button className="public-secondary" onClick={() => onGetStarted('age-groups')}>Find their starting point <span aria-hidden="true">↗</span></button></div>
        <div className="public-age-grid">{[
          ['color-palette', 'Tiny Stars', 'Ages 3–4', 'Big, simple choices. Notice colours, match shapes and play alongside a grown-up.'],
          ['cube', 'Little Stars', 'Ages 4–6', 'Build words, explore numbers and step into stories. Make a guess. Give it a try.'],
          ['bulb', 'Super Kids', 'Ages 7–9', 'Plan a mission, follow the clues and explain the thinking behind an idea.'],
        ].map(([icon,title,age,copy]) => <article key={title}><img src={'/landing/3dicons/'+icon+'.webp'} alt="" width="104" height="104" loading="lazy"/><p className="public-eyebrow">{age}</p><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </section>
      <section className="public-families" id="families" aria-labelledby="family-title">
        <div className="public-family-intro"><p className="public-eyebrow">FOR THE GROWN-UPS BESIDE THEM</p><h2 id="family-title">A little screen time.<br/>A world beyond it.</h2><p>Bloom starts with a question and ends with something to notice, try or talk about together.</p><button className="public-primary" onClick={() => onGetStarted('families')}>Create a family account <span aria-hidden="true">↗</span></button><p className="public-note">Already exploring? <button className="public-inline-button" onClick={onSignIn}>Sign in</button></p><div className="public-parent-companion"><HeroBumi size={150}/><span>Meet Bumi.<br/><strong>A curious companion.</strong></span></div></div>
        <div className="public-family-notes"><article><span aria-hidden="true">01</span><h3>Thinking comes first.</h3><p>A prediction, a choice, a reason. Room to try again and find out what happens.</p></article><article><span aria-hidden="true">02</span><h3>Make it part of your day.</h3><p>Count spoons at dinner. Find a shadow outside. Share one thing you noticed.</p></article><article><span aria-hidden="true">03</span><h3>Keep their discoveries close.</h3><p>A PIN-protected parent area with saved activity progress and discovery recaps.</p></article></div>
      </section>
      <section className="public-founder"><img src="/founder.jpg" alt="Sanju, the parent behind Bloom Juniors" width="64" height="64" loading="lazy"/><div><p className="public-eyebrow">BUILT BY A PARENT, FOR LITTLE EXPLORERS</p><p>For curious children. And the grown-ups beside them.</p><span>Sanju · Founder, Bloom Juniors</span></div></section>
    </main>
    <footer className="public-footer">
      <div className="public-footer-top"><div className="public-footer-brand"><BloomLogo/><p>Small discoveries.<br/>A world of possibilities.</p></div><nav aria-label="Adventures footer"><h2>LET’S EXPLORE</h2><a href="/play/story">Bumi’s story</a><a href="/play">The picnic</a><a href="/play/float">The water lab</a><a href="#adventures">All free adventures</a></nav><nav aria-label="Parents footer"><h2>FOR GROWN-UPS</h2><a href="/blog/">Parent guides</a><button onClick={onSignIn}>Sign in</button><a href="mailto:hello@bloomjuniors.com">Get in touch</a><a href="/privacy">Privacy</a></nav></div>
      <div className="public-footer-bottom"><p>Bloom Juniors · Made for curious minds.</p><a href="#public-title">Back to the little wonders ↑</a></div>
      <div className="public-footer-wordmark" aria-hidden="true">let curiosity bloom<span>✳</span></div>
    </footer>
  </div>
}
