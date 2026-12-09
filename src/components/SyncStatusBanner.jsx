import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SYNC_ERROR_EVENT, SYNC_OK_EVENT } from '../utils/syncStatus.js'

export default function SyncStatusBanner() {
  const [notice, setNotice] = useState(null)
  const dismissed = useRef(false)

  useEffect(() => {
    const onError = (e) => {
      const urgent = e.detail?.urgent === true
      if (!urgent && dismissed.current) return
      setNotice(previous => previous?.urgent && !urgent ? previous : { message: e.detail?.message || 'Cloud backup is waiting. A parent can check the connection or sign in again.', urgent })
    }
    const onOk = () => { dismissed.current = false; setNotice(null) }
    window.addEventListener(SYNC_ERROR_EVENT, onError)
    window.addEventListener(SYNC_OK_EVENT, onOk)
    return () => {
      window.removeEventListener(SYNC_ERROR_EVENT, onError)
      window.removeEventListener(SYNC_OK_EVENT, onOk)
    }
  }, [])

  if (!notice) return null

  // Saving notices must not move a child's controls when a request finishes.
  return createPortal(
    <aside data-testid="sync-status" role={notice.urgent ? 'alert' : 'status'} className="border-b border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
        <div className="mx-auto flex max-w-3xl items-start gap-3">
          {notice.urgent ? <p className="flex-1 font-round text-sm font-bold leading-5">{notice.message}</p> : <details className="min-w-0 flex-1 font-round text-sm"><summary className="cursor-pointer font-bold">For parents: cloud backup pending</summary><p className="mt-2">{notice.message}</p></details>}
          <button
            type="button"
            onClick={() => { dismissed.current = true; setNotice(null) }}
            className="min-h-11 shrink-0 rounded-full px-3 font-round text-xs font-black text-amber-800"
          >
            Close
          </button>
      </div>
    </aside>, document.body
  )
}
