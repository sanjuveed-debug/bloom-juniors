import { useState } from 'react'
import { trackEvent } from '../utils/analytics.js'
import './guest-parent-next.css'

// Word of mouth is how most families find a children's app, so the end of a
// free sample also lets a parent pass it on. On phones this opens the share
// sheet (WhatsApp, Messages and so on); elsewhere it opens WhatsApp on the web.
function shareLink(sample) {
  const url = new URL(window.location.pathname, window.location.origin)
  url.searchParams.set('utm_source', 'parent_share')
  url.searchParams.set('utm_medium', 'share')
  url.searchParams.set('utm_campaign', `sample_${sample}`)
  return url.toString()
}

export function ShareWithParent({ sample, text = 'A free 5-minute activity for children aged 4 to 6. No account or download needed:' }) {
  const [status, setStatus] = useState('')
  const share = async () => {
    const url = shareLink(sample)
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Bloom Juniors', text, url })
        trackEvent('sample_share_click', { sample, method: 'share_sheet' })
        setStatus('Thank you for sharing!')
        return
      }
    } catch (error) {
      if (error?.name === 'AbortError') return
    }
    trackEvent('sample_share_click', { sample, method: 'whatsapp' })
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener')
    setStatus('Thank you for sharing!')
  }
  return <div className="guest-parent-share">
    <p><strong>Know another parent who would enjoy this?</strong> Send it to them. It is free and needs no account.</p>
    <button type="button" onClick={share}>Share with a parent</button>
    {status && <p className="guest-parent-note" role="status">{status}</p>}
  </div>
}

// The other free samples, so a parent who is not ready to sign up can keep going.
const FREE_SAMPLES = [
  { sample: 'story', href: '/play/story', label: 'Bumi and the Giant Shadow' },
  { sample: 'shadow', href: '/play/shadow', label: 'Make a giant shadow' },
  { sample: 'float', href: '/play/float', label: 'Will it float?' },
  { sample: 'mix', href: '/play/mix', label: 'Mixing Lab' },
  { sample: 'maths', href: '/play/maths', label: 'Hide the dots maths' },
  { sample: 'picnic', href: '/play', label: 'Share the picnic' },
]

// The mental maths sample keeps no learning record, so only the others can be
// carried into a child's account (see src/utils/guestDiscoveries.js).
export default function GuestParentNext({ sample }) {
  const carries = sample !== 'maths'
  const others = FREE_SAMPLES.filter(item => item.sample !== sample).slice(0, 3)
  return <section className="guest-parent-next" aria-label="Continue with a parent account">
    <p className="guest-parent-kicker">FOR THE GROWN-UP</p>
    <h2>{sample === 'story' ? 'Keep this story in your child’s discoveries.' : carries ? 'Save this discovery for your child.' : 'Turn one discovery into a little routine.'}</h2>
    <p>{carries
      ? 'Create a parent account on this device and what your child just did moves into their own discovery journal. From there, choose activities for their age and pick up where they left off.'
      : 'Create a parent account to choose activities for your child’s age, keep their adventures in a discovery journal, and revisit what they tried.'}</p>
    <ul><li>Activities for ages 3–9</li><li>A separate profile for each child</li><li>A PIN-protected parent area</li></ul>
    <a href="/?app=1" onClick={() => trackEvent('sample_account_click', { sample, placement: 'completion' })}>{carries ? 'Save it with a parent account →' : 'Create a parent account →'}</a>
    <p className="guest-parent-note">{carries
      ? 'Sign up in this same browser. When you first open your child’s home, choose “Keep” to bring this discovery in.'
      : 'This practice is not saved. Account activities are kept in your child’s discovery journal.'}</p>
    <div className="guest-parent-more">
      <p><strong>Not ready yet?</strong> Try another free one, no account needed:</p>
      <nav aria-label="More free activities">{others.map(item => <a key={item.sample} href={item.href} onClick={() => trackEvent('sample_next_click', { sample, next: item.sample })}>{item.label} →</a>)}</nav>
    </div>
    <ShareWithParent sample={sample} />
  </section>
}
