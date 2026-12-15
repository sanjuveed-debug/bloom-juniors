import './bloom-home.css'

function Flower() {
  return <svg viewBox="-26 -26 52 52" aria-hidden="true">
    {['#ffae38','#ff816b','#ff832b','#ff7194','#ff9734'].map((fill,i) =>
      <ellipse key={i} cy="-14" rx="7.5" ry="12" fill={fill} transform={'rotate(' + 72*i + ')'}/>)}
    <circle r="9" fill="#13756c"/><circle r="5" fill="#ffda58"/>
  </svg>
}

function World({ name, description, href }) {
  return <a href={href} className={'bloom-world world-' + name.toLowerCase()}>
    <div className="world-window"><img alt="" src="/bloom-worlds-v1.webp" width="1254" height="1254"/></div>
    <div className="world-label">
      <div><h2>Bloom {name}</h2><p>{description}</p></div>
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 14h18m-8-8 8 8-8 8"/>
      </svg>
    </div>
  </a>
}

export default function BloomHome() {
  return <main className="bloom-home">
    <svg className="world-hills" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#d8ecda" d="M0 32C240 16 505 244 896 130S1300 40 1440 24V220H0Z"/>
      <path fill="#c3e5d3" d="M0 118Q255 30 638 141T1440 96V220H0Z"/>
    </svg>
    <header>
      <h1><Flower/><span>Bloom <b>Juniors</b></span></h1>
      <p>What would you like to do?</p>
    </header>
    <nav aria-label="Choose a Bloom world">
      <World name="Stories" description="Listen to a story with Bumi &amp; Nani" href={window.location.pathname.startsWith('/blog/') ? '/blog/stories/' : '/stories'}/>
      <World name="Learning" description="Play with words, numbers &amp; science" href="/learning"/>
    </nav>
    <footer><a href="/blog/">Parent guides</a><span aria-hidden="true">·</span><a href="/privacy">Privacy</a></footer>
  </main>
}
