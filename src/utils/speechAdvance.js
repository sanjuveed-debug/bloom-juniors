// Wait for feedback narration, with a minimum delay and a bounded fallback.
export function speakThenAdvance(speak, text, speakOptions, advance, timersRef, opts = {}) {
  // Keep feedback audible without making the game feel frozen. Azure normally
  // completes well inside this window; the cap prevents a missing onEnd event
  // from swallowing a young child's next tap for several seconds.
  const { minMs = 650, maxMs = 2500, scheduler, isActive = () => true } = opts
  let settled = false
  let speechDone = false
  let minDone = false

  const schedule = (fn, delay) => {
    if (scheduler) return scheduler.track(fn, delay)
    const id = window.setTimeout(fn, delay)
    const bucket = timersRef.current
    if (Array.isArray(bucket)) bucket.push(id)
    else if (bucket?.add) bucket.add(id)
  }

  const finish = () => {
    if (settled || !isActive()) return
    settled = true
    advance()
  }

  const tryAdvance = () => {
    if (settled || !speechDone || !minDone || !isActive()) return
    // A voice callback can arrive after the minimum elapsed but while hidden.
    if (scheduler) schedule(finish, 0)
    else finish()
  }

  speak(text, { ...speakOptions, onEnd: () => { speechDone = true; tryAdvance() } })

  schedule(() => { minDone = true; tryAdvance() }, minMs)
  schedule(finish, maxMs)
}
