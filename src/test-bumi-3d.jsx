import React from 'react'
import { createRoot } from 'react-dom/client'
import MeetBumi from './components/MeetBumi'
import './index.css'
createRoot(document.getElementById('root')).render(<React.StrictMode><main style={{ maxWidth: 448, margin: '0 auto', padding: '0 20px' }}><MeetBumi/></main></React.StrictMode>)
