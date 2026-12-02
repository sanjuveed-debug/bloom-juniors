import test from 'node:test'
import assert from 'node:assert/strict'
import { speakThenAdvance } from '../src/utils/speechAdvance.js'
import { createPausableTimers } from '../src/utils/pausableTimers.js'

function fixture() {
  let time = 0, id = 0, end, calls = 0, active = true
  const jobs = new Map()
  const clock = {
    now: () => time,
    schedule: (fn, delay) => { jobs.set(++id, { fn, at: time + delay }); return id },
    cancel: id => jobs.delete(id),
  }
  const scheduler = createPausableTimers(clock)
  return { scheduler, clock,
    start: (legacy = false) => {
      const bucket = { current: new Set() }
      speakThenAdvance((_text, options) => { end = options.onEnd }, 'Feedback', {}, () => calls++, bucket,
        { minMs: 100, maxMs: 500, ...(legacy ? {} : { scheduler, isActive: () => active }) })
      return bucket
    },
    end: () => end(), calls: () => calls,
    cancel: () => { active = false; scheduler.clearAll() },
    tick(ms) {
      const until = time + ms
      for (;;) {
        const next = [...jobs].filter(([, job]) => job.at <= until).sort((a, b) => a[1].at - b[1].at)[0]
        if (!next) break
        time = next[1].at; jobs.delete(next[0]); next[1].fn()
      }
      time = until
    },
  }
}

test('legacy timer buckets retain their minimum, narration and once-only fallback contract', () => {
  const f = fixture(), previous = globalThis.window
  globalThis.window = { setTimeout: f.clock.schedule }
  try {
    const bucket = f.start(true)
    assert.equal(bucket.current.size, 2)
    f.end(); f.tick(99); assert.equal(f.calls(), 0)
    f.tick(1); assert.equal(f.calls(), 1)
    f.end(); f.tick(1000); assert.equal(f.calls(), 1)
  } finally { globalThis.window = previous }
})

test('paused minimum and safety timers retain visible delay and advance only once on resume', () => {
  const f = fixture()
  f.start(); f.tick(40); f.scheduler.pause(); f.end(); f.tick(10000)
  assert.equal(f.calls(), 0)
  f.scheduler.resume(); f.tick(59); assert.equal(f.calls(), 0)
  f.tick(1); assert.equal(f.calls(), 1)
  f.end(); f.tick(1000); assert.equal(f.calls(), 1)
})

test('a voice ending after the minimum while hidden cannot bypass the paused scheduler', () => {
  const f = fixture()
  f.start(); f.tick(100); f.scheduler.pause(); f.end(); f.tick(10000)
  assert.equal(f.calls(), 0)
  f.scheduler.resume(); f.tick(0); assert.equal(f.calls(), 1)
})

test('exit blocks late narration completion after the minimum elapsed', () => {
  const f = fixture()
  f.start(); f.tick(100); f.cancel(); f.end(); f.tick(10000)
  assert.equal(f.calls(), 0)
})

test('missing narration uses remaining visible fallback delay, with late callbacks ignored', () => {
  const f = fixture()
  f.start(); f.tick(200); f.scheduler.pause(); f.tick(10000)
  assert.equal(f.calls(), 0)
  f.scheduler.resume(); f.tick(299); assert.equal(f.calls(), 0)
  f.tick(1); assert.equal(f.calls(), 1)
  f.end(); f.tick(1000); assert.equal(f.calls(), 1)
})
