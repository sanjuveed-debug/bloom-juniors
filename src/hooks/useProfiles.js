import { useState, useCallback, useEffect, useRef } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'
import { deleteCloudProfile, loadCloudProfiles, saveCloudProfile } from '../services/cloudStore.js'
import { reportSyncError } from '../utils/syncStatus.js'

const PROFILES_KEY = 'eduapp_profiles_v1'
const ACTIVE_KEY   = 'eduapp_active_profile'

export const PROFILE_COLORS = [
  { bg: 'linear-gradient(135deg, #8B00FF, #C77DFF)', color: '#8B00FF', name: 'Purple' },
  { bg: 'linear-gradient(135deg, #FF1D8E, #FF7DC0)', color: '#FF1D8E', name: 'Pink'   },
  { bg: 'linear-gradient(135deg, #00B4FF, #7DD8FF)', color: '#00B4FF', name: 'Blue'   },
  { bg: 'linear-gradient(135deg, #00C9A7, #5EEAD4)', color: '#00C9A7', name: 'Teal'   },
  { bg: 'linear-gradient(135deg, #FF9A3C, #FFD93D)', color: '#FF9A3C', name: 'Orange' },
  { bg: 'linear-gradient(135deg, #22C55E, #6BCB77)', color: '#22C55E', name: 'Green'  },
]

function cacheKey(base, owner = '') { return owner ? `${base}:${owner}` : base }

function loadProfiles(owner = '') {
  if (owner === null) return []
  try {
    const raw = localStorage.getItem(cacheKey(PROFILES_KEY, owner))
    if (!raw) {
      if (owner) return []
      // Migrate existing single-profile data
      const legacy = localStorage.getItem('yaagvi_progress_v1')
      if (legacy) {
        const defaultProfile = [{ id: 'profile_yaagvi', name: 'Yaagvi', colorIdx: 0, createdAt: Date.now() }]
        localStorage.setItem(PROFILES_KEY, JSON.stringify(defaultProfile))
        // Copy legacy progress to new key
        localStorage.setItem('eduapp_progress_profile_yaagvi', legacy)
        return defaultProfile
      }
      return []
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch { return [] }
}

function loadActiveId(owner = '') {
  if (owner === null) return null
  let stored
  try { stored = localStorage.getItem(cacheKey(ACTIVE_KEY, owner)) } catch {}
  if (stored) return stored
  // Auto-select if only one profile
  const profiles = loadProfiles(owner)
  if (profiles.length === 1) return profiles[0].id
  return null
}

function pendingProfiles(owner, cloudProfiles) {
  const cloudIds = new Set(cloudProfiles.map(profile => profile.id))
  return loadProfiles(owner).filter(profile => profile.pendingCloudSave === true && !cloudIds.has(profile.id))
}

function saveProfiles(profiles, owner = '') {
  if (owner === null) return
  try { localStorage.setItem(cacheKey(PROFILES_KEY, owner), JSON.stringify(profiles)) } catch {}
}

function saveActiveId(id, owner = '') {
  if (owner === null) return
  try { localStorage.setItem(cacheKey(ACTIVE_KEY, owner), id || '') } catch {}
}

function clearStoredProfiles(owner = '') {
  if (owner === null) return
  try {
    localStorage.removeItem(cacheKey(PROFILES_KEY, owner))
    localStorage.removeItem(cacheKey(ACTIVE_KEY, owner))
  } catch {}
}

export function useProfiles(localOwnerId = null) {
  const ownerRef = useRef(isSupabaseConfigured ? null : '')
  const [profiles, setProfiles] = useState(() => loadProfiles(ownerRef.current))
  const [activeId, setActiveId] = useState(() => loadActiveId(ownerRef.current))
  const restoreGenerationRef = useRef(0)

  const saveOwnedProfile = useCallback(async (profile, owner) => {
    await saveCloudProfile(profile, owner)
    const acknowledge = list => list.map(item => item.id === profile.id ? { ...item, pendingCloudSave: false } : item)
    saveProfiles(acknowledge(loadProfiles(owner)), owner)
    if (ownerRef.current === owner) setProfiles(acknowledge)
  }, [])

  // A parent PIN can reopen this account's offline cache while cloud auth is
  // unavailable. The cache identity was bound at a verified cloud sign-in.
  useEffect(() => {
    if (!isSupabaseConfigured || ownerRef.current || !localOwnerId) return
    ownerRef.current = localOwnerId
    setProfiles(loadProfiles(localOwnerId))
    setActiveId(loadActiveId(localOwnerId))
  }, [localOwnerId])

  const applyCloudProfiles = useCallback((cloudProfiles) => {
    if (!Array.isArray(cloudProfiles)) return false
    const pending = pendingProfiles(ownerRef.current, cloudProfiles)
    const nextProfiles = [...cloudProfiles, ...pending]
    setProfiles(nextProfiles)
    saveProfiles(nextProfiles, ownerRef.current)
    setActiveId(prev => {
      if (prev && nextProfiles.some(p => p.id === prev)) return prev
      const next = nextProfiles.length === 1 ? nextProfiles[0].id : null
      saveActiveId(next, ownerRef.current)
      return next
    })
    return true
  }, [])

  // INITIAL_SESSION also restores refreshes; caches belong to an authenticated
  // account, so an empty new account never inherits another family's children.
  useEffect(() => {
    if (!isSupabaseConfigured) return

    let cancelRetry = false
    let firstAttemptTimer = null

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelRetry) return
      if (event === 'SIGNED_OUT') {
        restoreGenerationRef.current++
        ownerRef.current = null
        setProfiles([])
        setActiveId(null)
        return
      }
      if (['INITIAL_SESSION', 'SIGNED_IN'].includes(event) && session?.user?.id) {
        const owner = session.user.id
        if (ownerRef.current !== owner) {
          ownerRef.current = owner
          setProfiles(loadProfiles(owner))
          setActiveId(loadActiveId(owner))
        }
        const generation = ++restoreGenerationRef.current
        // Retry with back-off: JWT may not be accepted server-side for a brief window after SIGNED_IN fires
        const attempt = (n) => {
          if (cancelRetry || generation !== restoreGenerationRef.current) return
          loadCloudProfiles()
            .then(cloudProfiles => {
              if (cancelRetry || generation !== restoreGenerationRef.current) return
              if (!Array.isArray(cloudProfiles)) return
              const pending = pendingProfiles(owner, cloudProfiles)
              applyCloudProfiles(cloudProfiles)
              pending.forEach(profile => saveOwnedProfile(profile, owner).catch(() => { if (ownerRef.current === owner) reportSyncError() }))
            })
            .catch(() => {
              if (cancelRetry || generation !== restoreGenerationRef.current) return
              if (n < 3) setTimeout(() => attempt(n + 1), 800 * n || 400)
              else reportSyncError()
            })
        }
        firstAttemptTimer = setTimeout(() => attempt(1), 700)
      }
    })

    return () => {
      cancelRetry = true
      clearTimeout(firstAttemptTimer)
      subscription.unsubscribe()
    }
  }, [applyCloudProfiles, saveOwnedProfile])

  const creatingRef = useRef(null)

  const reserveProfile = useCallback((name, colorIdx, ageGroup, emoji, maxPerGroup) => {
    if (isSupabaseConfigured && !ownerRef.current) return null
    if (creatingRef.current && creatingRef.current.owner === ownerRef.current) return null
    const groupCount = profiles.filter(profile => (profile.ageGroup || 'early') === ageGroup).length
    if (groupCount >= maxPerGroup) return null

    const newProfile = {
      id: crypto.randomUUID(),
      name: name.trim(),
      colorIdx,
      ageGroup,
      emoji,
      createdAt: Date.now(),
      pendingCloudSave: isSupabaseConfigured,
    }
    creatingRef.current = { id: newProfile.id, owner: ownerRef.current }
    setProfiles(prev => {
      const next = [...prev, newProfile]
      saveProfiles(next, ownerRef.current)
      return next
    })
    return newProfile
  }, [profiles])

  const releaseProfileReservation = id => {
    window.setTimeout(() => { if (creatingRef.current?.id === id) creatingRef.current = null }, 0)
  }

  const createProfile = useCallback((name, colorIdx = 0, ageGroup = 'early', emoji = null, maxPerGroup = 2) => {
    const newProfile = reserveProfile(name, colorIdx, ageGroup, emoji, maxPerGroup)
    if (!newProfile) return null
    if (isSupabaseConfigured) saveOwnedProfile(newProfile, ownerRef.current).catch(() => reportSyncError())
    releaseProfileReservation(newProfile.id)
    return newProfile.id
  }, [reserveProfile, saveOwnedProfile])

  const createProfileAndWait = useCallback(async (name, colorIdx = 0, ageGroup = 'early', emoji = null, maxPerGroup = 2) => {
    const newProfile = reserveProfile(name, colorIdx, ageGroup, emoji, maxPerGroup)
    if (!newProfile) return null
    const owner = ownerRef.current
    try {
      if (isSupabaseConfigured) {
        let lastError = null
        for (let attempt = 0; attempt < 3; attempt += 1) {
          try {
            await saveOwnedProfile(newProfile, owner)
            lastError = null
            break
          } catch (error) {
            lastError = error
            if (attempt < 2) await new Promise(resolve => window.setTimeout(resolve, 350 * (attempt + 1)))
          }
        }
        if (lastError) {
          reportSyncError()
          throw lastError
        }
      }
      if (owner !== ownerRef.current) throw new Error('Account changed before child setup finished')
      return newProfile.id
    } finally {
      releaseProfileReservation(newProfile.id)
    }
  }, [reserveProfile, saveOwnedProfile])

  const createProfilesBulk = useCallback((entries = [], ageGroup = 'early', maxPerGroup = 30) => {
    const currentGroup = profiles.filter(profile => (profile.ageGroup || 'early') === ageGroup)
    const existingNames = new Set(currentGroup.map(profile => profile.name.trim().toLowerCase()))
    const available = Math.max(0, maxPerGroup - currentGroup.length)
    const accepted = []
    const rejected = []

    for (const entry of entries) {
      if (accepted.length >= available) {
        rejected.push({ ...entry, reason: `Class limit is ${maxPerGroup}` })
        continue
      }

      const cleanName = String(entry?.name || '').trim().replace(/\s+/g, ' ').slice(0, 14)
      const nameKey = cleanName.toLowerCase()
      if (!cleanName) {
        rejected.push({ ...entry, reason: 'Missing name' })
        continue
      }
      if (existingNames.has(nameKey)) {
        rejected.push({ ...entry, reason: 'Duplicate name' })
        continue
      }

      existingNames.add(nameKey)
      accepted.push({
        id: crypto.randomUUID(),
        name: cleanName,
        colorIdx: Number.isFinite(entry?.colorIdx) ? entry.colorIdx : 0,
        ageGroup: entry?.ageGroup || ageGroup,
        emoji: entry?.emoji || null,
        createdAt: Date.now() + accepted.length,
        pendingCloudSave: isSupabaseConfigured,
      })
    }

    if (accepted.length > 0) {
      setProfiles(prev => {
        const next = [...prev, ...accepted]
        saveProfiles(next, ownerRef.current)
        return next
      })
      if (isSupabaseConfigured) {
        accepted.forEach(profile => saveOwnedProfile(profile, ownerRef.current).catch(() => reportSyncError()))
      }
    }

    return { created: accepted, rejected }
  }, [profiles, saveOwnedProfile])

  const switchProfile = useCallback((id) => {
    setActiveId(id)
    saveActiveId(id, ownerRef.current)
  }, [])

  const deleteProfile = useCallback((id) => {
    setProfiles(prev => {
      const next = prev.filter(p => p.id !== id)
      saveProfiles(next, ownerRef.current)
      return next
    })
    try { localStorage.removeItem(`eduapp_progress_${id}`) } catch {}
    if (isSupabaseConfigured) deleteCloudProfile(id).catch(() => reportSyncError())
    setActiveId(prev => {
      if (prev === id) { saveActiveId(null, ownerRef.current); return null }
      return prev
    })
  }, [])

  const updateProfile = useCallback((id, patch) => {
    setProfiles(prev => {
      const next = prev.map(p => p.id === id ? { ...p, ...patch } : p)
      saveProfiles(next, ownerRef.current)
      const changed = next.find(p => p.id === id)
      if (isSupabaseConfigured && changed) saveOwnedProfile(changed, ownerRef.current).catch(() => reportSyncError())
      return next
    })
  }, [saveOwnedProfile])

  const resetProfiles = useCallback(() => {
    restoreGenerationRef.current++
    clearStoredProfiles(ownerRef.current)
    setProfiles([])
    setActiveId(null)
  }, [])

  return {
    profiles,
    activeId,
    activeProfile: profiles.find(p => p.id === activeId) || null,
    createProfile,
    createProfileAndWait,
    createProfilesBulk,
    switchProfile,
    deleteProfile,
    updateProfile,
    resetProfiles,
  }
}
