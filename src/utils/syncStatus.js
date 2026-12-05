export const SYNC_ERROR_EVENT = 'yaagvi-sync-error'
export const SYNC_OK_EVENT = 'yaagvi-sync-ok'

export function reportSyncError(message = 'Progress is saved on this device. Cloud backup is waiting. A parent can check the connection or sign in again.', { urgent = false } = {}) {
  try {
    window.dispatchEvent(new CustomEvent(SYNC_ERROR_EVENT, { detail: { message, urgent, at: Date.now() } }))
  } catch {}
}

export function reportSyncSuccess() {
  try {
    window.dispatchEvent(new CustomEvent(SYNC_OK_EVENT))
  } catch {}
}
