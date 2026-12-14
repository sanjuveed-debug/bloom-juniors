import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'

const stories = JSON.parse(readFileSync('src/pages/bedtime-library.json', 'utf8'))

test('Bedtime stories have unique links, recordings, pictures and timed conversations', () => {
  const ids = new Set(['one-moonbeam'])
  for (const { id, title, words, starts, duration, levels } of stories) {
    assert.ok(title && !ids.has(id), id)
    ids.add(id)
    for (const suffix of ['.mp3', '.webp', '-end.webp']) {
      assert.ok(statSync('public/stories/' + id + suffix).size > 0, id)
    }
    assert.equal(words.length, starts.length)
    assert.equal(words.length % 2, 0)
    assert.equal(starts[0], 0)
    assert.ok(starts.every((t, i) => words[i].trim() && t < duration && (!i || t > starts[i-1])), id)
    assert.ok(Math.abs(levels.length / 12 - duration) < 1, id)
  }
  assert.ok(ids.size >= 10)
})
