const RETURN_TARGETS = {
  toddler: new Set(['colours', 'shapes', 'numbers', 'animals', 'fruits', 'bodyparts', 'alphabet', 'quizshow', 'wonderwhy', 'tiny-picnic']),
  early: new Set(['phonics', 'math', 'tricky', 'story', 'shapes', 'logic', 'wonderwhy', 'shadow-discovery']),
  junior: new Set(['timestables', 'fractions', 'reading', 'spelling', 'wordproblems', 'grammar', 'science', 'worldmap', 'spirituality', 'piggybank', 'exercise', 'wonderwhy', 'market']),
}

export function getReturnLinkRequest(search = globalThis.location?.search || '') {
  const params = new URLSearchParams(search)
  return { target: params.get('target') || '', profileId: params.get('profile') }
}

export function needsReturnProfileChoice(profiles, activeId, classroomMode = false, search = globalThis.location?.search || '') {
  const request = getReturnLinkRequest(search)
  if (!request.target && request.profileId === null) return false
  if (classroomMode) return true
  if (request.profileId !== null) return !profiles.some(profile => profile.id === request.profileId && activeId === profile.id && isValidReturnTarget(profile.ageGroup, request.target))
  return true
}

export function getReturnDeepLinkTarget(ageGroup, search = globalThis.location?.search || '', profileId) {
  const age = RETURN_TARGETS[ageGroup] ? ageGroup : 'early'
  const { target, profileId: recipient } = getReturnLinkRequest(search)
  if (recipient !== null && (!profileId || recipient !== profileId)) return ''
  return RETURN_TARGETS[age].has(target) ? target : ''
}

export function clearReturnDeepLink() {
  try {
    const url = new URL(globalThis.location.href)
    url.searchParams.delete('target')
    url.searchParams.delete('profile')
    globalThis.history?.replaceState?.(globalThis.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  } catch {}
}

export function bindReturnDeepLinkProfile(profileId) {
  const url = new URL(globalThis.location.href)
  url.searchParams.set('profile', profileId)
  globalThis.history?.replaceState?.(globalThis.history.state, '', `${url.pathname}${url.search}${url.hash}`)
}

export function consumeReturnDeepLinkTarget(ageGroup, profileId) {
  const target = getReturnDeepLinkTarget(ageGroup, globalThis.location?.search || '', profileId)
  if (!target) return ''
  clearReturnDeepLink()
  return target
}

export function isValidReturnTarget(ageGroup, target) {
  const age = RETURN_TARGETS[ageGroup] ? ageGroup : 'early'
  return RETURN_TARGETS[age].has(String(target || ''))
}
