import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useProfiles } from './hooks/useProfiles.js'
function Review() {
  const { profiles, activeId, switchProfile, createProfileAndWait, deleteProfile } = useProfiles()
  const [result, setResult] = useState('')
  return <><ul aria-label="Child profiles">{profiles.map(profile => <li key={profile.id}><button onClick={() => switchProfile(profile.id)}>{profile.name}</button><button onClick={() => deleteProfile(profile.id)}>Delete {profile.name}</button></li>)}</ul>
    <output aria-label="Active child">{activeId || 'none'}</output>
    <button onClick={async () => { try { setResult(await createProfileAndWait('New synthetic child')) } catch { setResult('Account changed or save unavailable') } }}>Create child</button>
    <p role="status">{result}</p></>
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Review/></React.StrictMode>)
