import { Sample, StoryShelf } from './Families'
import './storybook-front.css'

export default function FrontPage({Flower}) {
  return <main className="story-front">
    <section className="front-sky">
      <img className="front-space" src="/stories/kalpana.webp" alt="Bumi floats above Earth in a spacesuit." fetchPriority="high"/>
      <div className="front-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></div>
      <header>
        <strong><Flower/>Bloom Juniors</strong>
        <a href="/families">For parents <span aria-hidden="true">↗</span></a>
      </header>
      <div className="front-invite">
        <h1>A story tonight.<br/><em>A discovery <br/>tomorrow.</em></h1>
        <p>Bedtime stories with Bumi and Nani, and little experiments for curious mornings.</p>
        <nav aria-label="Choose a Bloom world">
          <a className="bloom-world world-stories" href="/stories">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18V9a9 9 0 0 1 18 0v9M3 13h4v8H5q-2 0-2-2Zm18 0h-4v8h2q2 0 2-2Z"/></svg>Bloom Stories
          </a>
          <a className="bloom-world world-learning" href="/learning">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15"/></svg>Bloom Learning
          </a>
        </nav>
      </div>
      <div className="front-player"><Sample compact/></div>
      <svg className="front-edge" viewBox="0 0 1200 50" preserveAspectRatio="none" aria-hidden="true"><path fill="#fcf8ee" d="M0 25Q240 -12 600 23T1200 14V50H0Z"/></svg>
    </section>
    <div className="family-page"><div className="family-wrap">
      <StoryShelf/>
      <section className="family-day">
        <div><small>Bloom Learning</small><h2>Why doesn’t a spaceship fall?</h2>
          <a href="/play/orbit">Try the orbit experiment →</a></div>
        <div><strong>From the story to the sky</strong><p>Listen to Kalpana’s Window, then help a spaceship find its way around Earth.</p>
          <a href="/stories?story=kalpana">Open Kalpana’s Window →</a></div>
      </section>
      <footer><a href="/blog/">Parent guides</a><a href="/privacy">Privacy</a></footer>
    </div></div>
  </main>
}
