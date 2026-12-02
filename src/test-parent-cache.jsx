import React from 'react'
import { createRoot } from 'react-dom/client'
import { useGuardian } from './hooks/useGuardian.js'
import { useProfiles } from './hooks/useProfiles.js'
function Review() {
  const { guardian, isLoggedIn, initializing, authError, login } = useGuardian()
  const { profiles } = useProfiles(isLoggedIn ? guardian?.ownerId : null)
  return <main>
    <output aria-label="Parent account">{initializing ? 'Loading' : isLoggedIn ? guardian.email : 'Signed out'}</output>
    <p>{authError}</p>
    <ul aria-label="Child profiles">{profiles.map(profile => <li key={profile.id}>{profile.name}</li>)}</ul>
    <button onClick={() => login('old@example.test', '1234', '')}>Unlock saved parent</button>
  </main>
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Review/></React.StrictMode>)
