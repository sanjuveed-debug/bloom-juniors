import { useEffect, useState } from 'react'
import MixingLab from '../modules/MixingLab.jsx'
import { normalizeMixingLab } from '../utils/mixingLab.js'
import GuestParentNext from '../components/GuestParentNext.jsx'
import useSampleFunnel from '../hooks/useSampleFunnel.js'
const KEY = 'bloom_guest_mix_v1'
export default function PlayMix() {
  const [progress, update] = useState(() => { try { const value = JSON.parse(localStorage.getItem(KEY)); return { mixingLab: normalizeMixingLab(value?.mixingLab), sessions: Array.isArray(value?.sessions) ? value.sessions : [] } } catch { return {} } })
  const [saved, setSaved] = useState(true)
  const complete = progress.mixingLab?.phase === 'complete'
  useSampleFunnel('mix', progress.mixingLab?.updatedAt > 0, complete)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(progress)); setSaved(true) } catch { setSaved(false) } }, [progress])
  return <><div style={{ padding: '8px 20px', textAlign: 'center', background: '#7a3d12', color: 'white', fontSize: 13 }}>FREE DISCOVERY · NO ACCOUNT NEEDED</div>{!saved && <p role="status">Your browser could not save. Keep this page open to continue.</p>}<MixingLab progress={progress} update={update} guest onBack={() => { window.location.href = '/learning#adventures' }}/>{complete && <GuestParentNext sample="mix"/>}</>
}
