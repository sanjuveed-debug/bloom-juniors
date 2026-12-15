// This cache has no automatic expiry. Only explicit downloads write to it.
// Workbox reads it before its general media routes and handles byte ranges.
const cacheName = 'bloom-story-downloads-v1'
export const track = story => '/stories/' + (story.audio || story.id) + '.mp3'
const pictures = ({id}) => [
  'moon-window', 'moon-sleep',
  ...(id === 'one-moonbeam' ? ['moon-walk', 'moon-flower'] : [id, id + '-end']),
  ...(id === 'kalpana' ? ['kalpana-fold', 'kalpana-slipper', 'kalpana-glider', 'kalpana-earth'] : []),
].map(name => '/stories/' + name + '.webp')

// WebKit can bypass service worker range responses for native media.
// Give the audio element a seekable local file, also when navigator.onLine is stale.
export async function localRecording(story) {
  try {
    const cache = await caches.open(cacheName)
    const response = await cache.match(track(story))
    if (response) return URL.createObjectURL(await response.blob())
  } catch { /* use the network URL when storage is unavailable */ }
  return track(story)
}

export async function downloaded(library) {
  const cache = await caches.open(cacheName)
  const urls = new Set((await cache.keys()).map(key => new URL(key.url).pathname))
  return library.filter(item => urls.has(track(item)) && pictures(item).every(path => urls.has(path))).map(item => item.id)
}

export async function setDownload(story, remove) {
  if (!navigator.serviceWorker || !(await navigator.serviceWorker.getRegistration())?.active) {
    throw new Error('Offline player unavailable')
  }
  const cache = await caches.open(cacheName)
  const audio = track(story)
  const shared = pictures(story).slice(0, 2)
  async function clear() {
    await cache.delete(audio)
    for (const path of pictures(story)) if (!shared.includes(path)) await cache.delete(path)
    if (!(await cache.keys()).some(key => key.url.endsWith('.mp3'))) {
      for (const path of shared) await cache.delete(path)
    }
  }
  if (remove) return clear()
  try {
    // Audio is the commit marker. Never expose a partial download on the shelf.
    for (const path of [...pictures(story), audio]) {
      const response = await fetch(path)
      const blob = await response.blob()
      const length = Number(response.headers.get('content-length'))
      if (response.status !== 200 || !blob.size || (length && length !== blob.size) ||
          (path === audio ? !blob.type.startsWith('audio/') || blob.size < story.duration * 4000 : !blob.type.startsWith('image/'))) {
        throw new Error('Incomplete story')
      }
      await cache.put(path, new Response(blob, {headers: {'Content-Type':blob.type, 'Content-Length':String(blob.size), 'Accept-Ranges':'bytes'}}))
    }
  } catch (error) {
    await clear()
    throw error
  }
}
