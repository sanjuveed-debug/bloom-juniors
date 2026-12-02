import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useReducedMotion } from 'framer-motion'
import BumiCharacter from './BumiCharacter'
import './bumi-3d.css'

// A button that opens a still 3D model of Bumi to turn around. The viewer code and
// the model file are requested only after the button is pressed, and the usual 2D
// Bumi is shown if WebGL or the model is unavailable. Expressions stay with 2D Bumi.

function Bumi3DDialog({ onClose }) {
  const dialog = useRef(null)
  const reduced = useReducedMotion()
  const [Viewer, setViewer] = useState(null)
  const [failed, setFailed] = useState(false)

  // Closed before React removes it, so the page behind is usable again straight away.
  useLayoutEffect(() => {
    const node = dialog.current
    if (!node.open) node.showModal?.()
    return () => { if (node.open) node.close() }
  }, [])
  useEffect(() => {
    let cancelled = false
    import('./Bumi3DViewer.jsx').then(
      module => { if (!cancelled) setViewer(() => module.default) },
      () => { if (!cancelled) setFailed(true) },
    )
    return () => { cancelled = true }
  }, [])

  return <dialog
    ref={dialog}
    className="bumi-3d-dialog"
    aria-labelledby="bumi-3d-title"
    // React passes these events up through the portal, so they are stopped here:
    // otherwise Escape or a tap would also close a dialog this preview was opened from.
    onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose() }}
    onClose={event => event.stopPropagation()}
    onKeyDown={event => event.stopPropagation()}
    onClick={event => { event.stopPropagation(); if (event.target === dialog.current) onClose() }}
  >
    <div className="bumi-3d-panel">
      <header className="bumi-3d-header">
        <h2 id="bumi-3d-title">Bumi in 3D</h2>
        <button type="button" className="bumi-3d-close" onClick={onClose} aria-label="Close 3D Bumi">×</button>
      </header>
      {failed
        ? <div className="bumi-3d-fallback" data-bumi-3d="fallback">
          <BumiCharacter size={170} state="wave"/>
          <p role="status">3D Bumi can’t load here right now, so here is Bumi as usual.</p>
        </div>
        : <>
          {Viewer
            ? <Viewer reduced={Boolean(reduced)} onFail={() => setFailed(true)}/>
            : <div className="bumi-3d-viewer" data-bumi-3d="loading"><div className="bumi-3d-stage"><p className="bumi-3d-status" role="status">Getting 3D Bumi ready…</p></div></div>}
          <p className="bumi-3d-hint">Drag Bumi to look all around.</p>
          <p className="bumi-3d-note">This 3D Bumi stands still. Bumi still waves, thinks and celebrates in your adventures.</p>
        </>}
    </div>
  </dialog>
}

export default function Bumi3DPreview({ label = 'See Bumi in 3D' }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && !open) trigger.current?.focus()
    wasOpen.current = open
  }, [open])
  const close = () => setOpen(false)
  return <>
    <button ref={trigger} type="button" className="bumi-3d-open" onClick={() => setOpen(true)}>{label}</button>
    {open && createPortal(<Bumi3DDialog onClose={close}/>, document.body)}
  </>
}
