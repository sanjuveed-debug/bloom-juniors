import React, { useEffect, useRef, useState } from 'react'

export default function VoiceStatusToast() {
  const [visible, setVisible] = useState(false)
  const shown = useRef(false)

  useEffect(() => {
    const unavailable = () => {
      if (shown.current) return
      shown.current = true
      try {
        if (sessionStorage.getItem('bloom_voice_notice_shown_v1')) return
        sessionStorage.setItem('bloom_voice_notice_shown_v1', '1')
      } catch { /* A denied preference store must not interrupt play. */ }
      setVisible(true)
    }
    window.addEventListener('bloom:tts-unavailable', unavailable)
    return () => {
      window.removeEventListener('bloom:tts-unavailable', unavailable)
    }
  }, [])

  if (!visible) return null
  return <aside role="status" data-testid="voice-unavailable" className="mx-auto flex max-w-3xl items-center gap-3 border-t border-amber-200 bg-[#fff8dc] p-3 text-[#4b260e]">
    <p className="min-w-0 flex-1 font-round text-sm">Voice is unavailable. You can keep playing with the pictures and words, or tap the speaker to try again.</p>
    <button onClick={() => setVisible(false)} aria-label="Close voice message" className="h-12 w-12 shrink-0 rounded-full bg-white font-bubble">×</button>
  </aside>
}
