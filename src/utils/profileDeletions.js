const key = owner => `eduapp_profile_deletions_v1:${owner}`

export function readProfileDeletions(owner) {
  if (!owner) return {}
  try {
    const data = JSON.parse(localStorage.getItem(key(owner)) || '{}')
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {}
  } catch { return {} }
}

export function recordProfileDeletion(owner, id, pending = true) {
  if (!owner || !id) return false
  try {
    localStorage.setItem(key(owner), JSON.stringify({ ...readProfileDeletions(owner), [id]: pending }))
    return true
  } catch { return false }
}

export function isProfileDeleted(owner, id) {
  return Object.hasOwn(readProfileDeletions(owner), id)
}
