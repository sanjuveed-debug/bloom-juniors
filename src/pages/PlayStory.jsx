import { useCallback, useEffect, useState } from 'react'
import StoryAdventure from '../modules/StoryAdventure.jsx'
import { normalizeStoryAdventure } from '../utils/storyAdventure.js'
import useSampleFunnel from '../hooks/useSampleFunnel.js'
import GuestParentNext from '../components/GuestParentNext.jsx'

const KEY = 'bloom_guest_story_adventure_v1'
export default function PlayStory() {
  const [progress, setProgress] = useState(() => {
    try { return { storyAdventure: normalizeStoryAdventure(JSON.parse(localStorage.getItem(KEY))) } }
    catch { return { storyAdventure: normalizeStoryAdventure() } }
  })
  const [saved, setSaved] = useState(true)
  const update = useCallback(change => setProgress(current => typeof change === 'function' ? change(current) : { ...current, ...change }), [])
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(progress.storyAdventure)); setSaved(true) }
    catch { setSaved(false) }
  }, [progress])
  useSampleFunnel('story', progress.storyAdventure.updatedAt > 0, Boolean(progress.storyAdventure.report))
  return <>
    <p style={{ textAlign: 'center', padding: '8px 16px', background: '#293e3c', color: '#fff7e8', fontSize: 12, margin: 0 }}>Free story · no account needed</p>
    {!saved && <p role="status">This browser could not save your place. Keep this page open to continue.</p>}
    <StoryAdventure progress={progress} update={update} onBack={() => { window.location.href = '/learning#adventures' }} onExplore={() => { window.location.href = '/play/shadow' }}/>
    {saved && <p style={{ textAlign: 'center', padding: '12px 16px', background: '#293e3c', color: '#fff7e8', fontSize: 12, margin: 0 }}>Your place is saved only on this device.</p>}
    {progress.storyAdventure.complete && <GuestParentNext sample="story"/>}
  </>
}
