import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')

test('the public homepage offers six real samples, including the story and mental maths', () => {
  const landing = read('src/pages/PublicLanding.jsx')
  const links = [...landing.matchAll(/className="public-adventure"[^>]*href="([^"]+)"/g)].map(match => match[1])
  assert.deepEqual(links, ['/play/story', '/play/float', '/play', '/play/shadow', '/play/maths', '/play/mix'])
  assert.match(landing, /data-adventure="mental-maths" href="\/play\/maths"/)
})

test('/play/maths opens the no-account sample without loading the signed-in app', () => {
  const main = read('src/main.jsx')
  assert.match(main, /const PlayMaths = React\.lazy\(\(\) => import\('\.\/pages\/PlayMaths\.jsx'\)\)/)
  assert.match(main, /=== '\/play\/maths'/)
  const page = read('src/pages/PlayMaths.jsx')
  assert.match(page, /useSampleFunnel\('maths'/)
  assert.match(page, /<GuestParentNext sample="maths"\/>/)
  assert.match(page, /bloom_guest_maths_v1/)
})

test('mental maths has its own picture and readable buttons', () => {
  const art = read('src/components/ActivityArtwork.jsx')
  assert.match(art, /'mental-maths':'#[0-9a-f]{6}'/)
  assert.match(art, /id === 'mental-maths'/)
  const activity = read('src/components/MentalMath.jsx')
  assert.equal(activity.match(/className="bubble-btn[^"]*"/g).length, activity.match(/className="bubble-btn[^"]*" style=\{button\}/g).length, 'every bubble button needs a fill')
})
