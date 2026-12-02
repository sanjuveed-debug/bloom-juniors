import test from 'node:test'
import assert from 'node:assert/strict'
import { HERO_FIRST_DELAY, HERO_GESTURES, HERO_GESTURE_GAP, heroDelay, heroGesture } from '../src/utils/bumiHero.js'
import { getBumiMotion } from '../src/utils/bumiMotion.js'

test('homepage Bumi says hello first, then cycles calm gestures', () => {
  assert.equal(heroGesture(0), 'wave')
  assert.deepEqual([1, 2, 3, 4, 5].map(heroGesture), ['wonder', 'hop', 'sway', 'nod', 'wave'])
  assert.equal(heroGesture(HERO_GESTURES.length * 5 + 2), 'hop')
  assert.equal(heroDelay(0), HERO_FIRST_DELAY)
  assert.equal(heroDelay(3), HERO_GESTURE_GAP)
  assert.ok(HERO_GESTURE_GAP >= 2100 + 4000, 'at least four seconds of rest after each 2.1 second gesture')
})

test('sway rocks both ways with raised arms and ends neutral', () => {
  const idle = getBumiMotion('idle', 700)
  const leans = [400, 500, 600, 700, 800, 900, 1000, 1100, 1200].map(t => getBumiMotion('sway', t).lean - getBumiMotion('idle', t).lean)
  assert.ok(Math.max(...leans) > 3 && Math.min(...leans) < -3)
  assert.ok(getBumiMotion('sway', 700).leftArm - idle.leftArm > 20)
  assert.ok(getBumiMotion('sway', 700).rightArm - idle.rightArm < -20)
  const end = getBumiMotion('sway', 2200), rest = getBumiMotion('idle', 2200)
  assert.ok(Math.abs(end.lean - rest.lean) < 0.01 && Math.abs(end.leftArm - rest.leftArm) < 0.01)
})

test('sway does not disturb the other gestures or reduced motion', () => {
  for (const state of ['idle', 'wave', 'think', 'celebrate', 'nod']) {
    const m = getBumiMotion(state, 700)
    assert.ok(Number.isFinite(m.lean) && Number.isFinite(m.leftArm) && Number.isFinite(m.rightArm))
  }
  assert.equal(getBumiMotion('sway', 700, { reduced: true }).lean, 0)
  assert.deepEqual(getBumiMotion('idle', 3200, { reduced: true }), getBumiMotion('idle', 9900, { reduced: true }))
})

test('wonder lifts the brows and leaf, keeps both arms in view and ends neutral', () => {
  const idle = getBumiMotion('idle', 700), wonder = getBumiMotion('wonder', 700)
  assert.ok(wonder.brow < idle.brow - 4 && wonder.leaf > idle.leaf + 4)
  assert.equal(wonder.rightArmScale, 1)
  assert.ok(Math.abs(wonder.rightArm - idle.rightArm) < 30)
  assert.ok(Math.abs(getBumiMotion('wonder', 2200).brow - getBumiMotion('idle', 2200).brow) < 0.01)
})

test('hop crouches, leaves the ground three times with a stretch, and lands neutral', () => {
  const at = t => getBumiMotion('hop', t), rest = t => getBumiMotion('idle', t)
  assert.ok(at(330).squashY < 0.95 && at(330).squashX > 1.03, 'crouch before take-off')
  for (const apex of [580, 1030, 1450]) {
    assert.ok(at(apex).lift < -10, `in the air at ${apex}ms`)
    assert.ok(at(apex).squashY > 1.01 && at(apex).squashX < 1)
  }
  assert.ok(at(580).lift < at(1030).lift && at(1030).lift < at(1450).lift, 'each hop a little lower')
  assert.ok(Math.abs(at(810).lift) < 3 && Math.abs(at(1250).lift) < 3, 'feet touch down between hops')
  assert.ok(at(580).mouth === 1 && at(580).brow < rest(580).brow - 3 && at(580).leftArm > rest(580).leftArm + 60)
  const end = at(2200)
  assert.ok(Math.abs(end.lift) < 0.01 && end.squashX === 1 && end.squashY === 1 && end.mouth === 0)
})

test('only the hop squashes Bumi, and reduced motion never lifts or squashes', () => {
  for (const state of ['idle', 'wave', 'think', 'celebrate', 'nod', 'sway', 'wonder']) for (const t of [0, 330, 580, 1650]) {
    const m = getBumiMotion(state, t)
    assert.equal(m.squashX, 1); assert.equal(m.squashY, 1)
  }
  const still = getBumiMotion('hop', 580, { reduced: true })
  assert.equal(still.lift, 0); assert.equal(still.squashX, 1); assert.equal(still.squashY, 1)
})

test('the welcome plays once per session, never under reduced motion or when a link points into the page', async () => {
  const { shouldShowWelcome, WELCOME_LINES, WELCOME_MS } = await import('../src/utils/bumiHero.js')
  assert.equal(shouldShowWelcome({}), true)
  assert.equal(shouldShowWelcome({ seen: true }), false)
  assert.equal(shouldShowWelcome({ reduced: true }), false)
  assert.equal(shouldShowWelcome({ hash: '#adventures' }), false)
  assert.equal(shouldShowWelcome({ seen: true, search: '?welcome=1' }), true)
  assert.equal(shouldShowWelcome({ reduced: true, search: '?welcome=1' }), false)
  assert.equal(shouldShowWelcome({ search: '?utm_source=x&welcome=0' }), false)
  assert.equal(WELCOME_LINES.length, 3); assert.ok(WELCOME_LINES.some(line => line.includes('Bloom Juniors')), 'the welcome names Bloom Juniors')
  assert.ok(WELCOME_MS >= 2500 && WELCOME_MS <= 4000, 'long enough to read, short enough not to annoy')
})
