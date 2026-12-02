import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useProgress } from './hooks/useProgress.js'

function Child() {
  const { progress, update } = useProgress('restore-review')
  return <><output aria-label="Saved stars">{progress.stars}</output><button onClick={() => update(p => ({ ...p, stars: p.stars + 1 }))}>Save a discovery</button></>
}
function Review() {
  const [open, setOpen] = useState(true)
  return <><button onClick={() => setOpen(false)}>Leave child</button>{open ? <Child/> : <p>Child closed</p>}</>
}
createRoot(document.getElementById('root')).render(<React.StrictMode><Review/></React.StrictMode>)
