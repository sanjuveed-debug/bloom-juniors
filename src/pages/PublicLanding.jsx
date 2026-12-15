import BloomLogo from '../components/BloomLogo.jsx'
import HeroBumi from '../components/HeroBumi.jsx'
import AppUpdateNotice from '../components/AppUpdateNotice.jsx'
import { trackEvent } from '../utils/analytics.js'
import './public-landing.css'

export default function PublicLanding({ onGetStarted, onSignIn }) {
  const closeMenu = event => event.currentTarget.closest('details')?.removeAttribute('open')
  return <div className="bloom-public" data-design="bloom-storybook-world">
    <a className="public-skip" href="#main">Skip to content</a>
    <header className="public-nav">
      <a className="public-brand" href="/" aria-label="Bloom Juniors home"><BloomLogo /></a>
      <nav className="public-desktop-nav" aria-label="Main navigation"><a href="/stories">Stories</a><a href="#adventures">The adventures</a><a href="#families">For parents</a><a href="/blog/">Parent guides</a></nav>
      <button className="public-sign-in" onClick={onSignIn}>Sign in <span aria-hidden="true">↗</span></button>
      <details className="public-mobile-menu" onKeyDown={event => { if (event.key === 'Escape') { event.currentTarget.removeAttribute('open'); event.currentTarget.querySelector('summary').focus() } }}>
        <summary>Menu <span aria-hidden="true">☰</span></summary>
        <nav aria-label="Mobile navigation"><a href="/stories" onClick={closeMenu}>Bloom Stories</a><a href="#adventures" onClick={closeMenu}>The adventures</a><a href="#families" onClick={closeMenu}>For parents</a><a href="/blog/">Parent guides</a></nav>
      </details>
    </header>
    <AppUpdateNotice />
 <main id="main" tabIndex={-1}>
  <section className="storybook-world" aria-labelledby="world-title">
   <div className="storybook-world-art" aria-hidden="true"/>
   <div className="storybook-world-shade" aria-hidden="true"/>
   <div className="storybook-invitation"><p>A WORLD OF LITTLE DISCOVERIES</p><h1 id="world-title">Come curious.<br/>Leave a little<br/><em>wide-eyed.</em></h1><p className="storybook-description">Follow Bumi into stories, playful experiments and everyday wonders. For little explorers aged 3–9.</p><a className="storybook-play" href="/play/story" onClick={() => trackEvent('sample_cta_click', { sample: 'story', placement: 'homepage_hero' })}><span aria-hidden="true">▶</span> Play a free story <span aria-hidden="true">→</span></a><small>No account needed. Your adventure starts here.</small></div>
   <div className="storybook-bumi"><span className="storybook-hello">“Come on. I found something!”</span><HeroBumi size={290}/><span className="storybook-shadow" aria-hidden="true"/></div>
   <div className="storybook-chapter-mark"><span>YOUR FIRST ADVENTURE</span><strong>Bumi & the Giant Shadow</strong><p>A tiny rabbit. A very big mystery.</p></div>
   <div className="storybook-world-bottom"><span aria-hidden="true">✦</span> A story to step into. An idea to take outside.</div>
  </section>
  <section className="storybook-chapters" id="adventures"><p className="storybook-eyebrow">FOLLOW YOUR CURIOSITY</p><h2>Every “what if”<br/>is a little doorway.</h2><div className="storybook-stops"><a className="public-adventure" data-adventure="story" href="/play/story" onClick={() => trackEvent('sample_cta_click', { sample: 'story', placement: 'homepage_adventures' })}><span className="storybook-stop-icon" aria-hidden="true">☾</span><small>01 · WATCH & WONDER</small><h3>A shadow with a secret.</h3><p>Step into Bumi’s little theatre.</p><b>Open the story →</b></a><a className="public-adventure" data-adventure="float-discovery" href="/play/float" onClick={() => trackEvent('sample_cta_click', { sample: 'float', placement: 'homepage_adventures' })}><span className="storybook-stop-icon" aria-hidden="true">≈</span><small>02 · GUESS & TRY</small><h3>A question by the water.</h3><p>Will it float? There’s one way to find out.</p><b>Try the water lab →</b></a><a className="public-adventure" data-adventure="picnic" href="/play" onClick={() => trackEvent('sample_cta_click', { sample: 'picnic', placement: 'homepage_adventures' })}><span className="storybook-stop-icon" aria-hidden="true">✳</span><small>03 · COUNT & CARE</small><h3>A place for everyone.</h3><p>Help Bumi share a little picnic.</p><b>Come to the picnic →</b></a></div><p className="storybook-more"><a className="public-adventure" data-adventure="shadow-discovery" href="/play/shadow" onClick={() => trackEvent('sample_cta_click', { sample: 'shadow', placement: 'homepage_adventures' })}>Make a shadow →</a><a className="public-adventure" data-adventure="mental-maths" href="/play/maths" onClick={() => trackEvent('sample_cta_click', { sample: 'maths', placement: 'homepage_adventures' })}>Think with numbers →</a><a className="public-adventure" data-adventure="mixing-lab" href="/play/mix" onClick={() => trackEvent('sample_cta_click', { sample: 'mix', placement: 'homepage_adventures' })}>Try the mixing lab →</a></p></section>
  <section className="storybook-parents" id="families"><p className="storybook-eyebrow">FOR THE GROWN-UPS BESIDE THEM</p><h2>It starts on a screen.<br/>It grows in their world.</h2><p>A shadow on the wall. A question at dinner. One more “why?” on the walk home. Bloom gives you little discoveries to carry into your day together.</p><button onClick={() => onGetStarted('families')}>Create a family account <span aria-hidden="true">→</span></button><span>AGES 3–4 &nbsp; / &nbsp; AGES 4–6 &nbsp; / &nbsp; AGES 7–9</span></section>
 </main><footer className="storybook-footer"><BloomLogo/><p>Let curiosity take the lead.</p><nav aria-label="Footer"><a href="/blog/">Parent guides</a><a href="/privacy">Privacy</a><a href="mailto:hello@bloomjuniors.com">Say hello</a></nav></footer>
  </div>
}
