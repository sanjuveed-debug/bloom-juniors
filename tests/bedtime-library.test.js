import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'

const stories = JSON.parse(readFileSync('src/pages/bedtime-library.json', 'utf8'))

test('Bedtime stories have unique links, recordings, pictures and timed conversations', () => {
  const ids = new Set()
  for (const { id, title, words, starts, duration, levels, audio, speakers, turns } of stories) {
    assert.ok(title && !ids.has(id), id)
    ids.add(id)
    assert.ok(statSync('public/stories/' + (audio || id) + '.mp3').size > 0)
    assert.ok(duration >= 420, id)
    assert.equal(speakers.length, words.length)
    assert.equal(turns.length, words.length)
    assert.equal(speakers[0], 'Narrator')
    assert.deepEqual(new Set(speakers), new Set(['Bumi','Nani','Narrator']))
    assert.ok(turns.every((t,i) => !i || t >= turns[i-1]))
    if (id !== 'one-moonbeam') for (const suffix of ['.webp', '-end.webp']) {
      assert.ok(statSync('public/stories/' + id + suffix).size > 0, id)
    }
    assert.equal(words.length, starts.length)
    assert.equal(starts[0], 0)
    assert.ok(starts.every((t, i) => words[i].trim() && t < duration && (!i || t > starts[i-1])), id)
    assert.ok(Math.abs(levels.length / 12 - duration) < 1, id)
  }
  assert.ok(ids.size >= 28)
})

test('Voice revisions keep a complete timeline for existing bookmarks', () => {
  for (const { id, previousRecording, audio, words } of stories) {
    if (!previousRecording) continue
    const { starts, duration } = previousRecording
    assert.notEqual(previousRecording.audio, audio, id)
    assert.equal(starts.length, words.length, id)
    assert.equal(starts[0], 0, id)
    assert.ok(starts.every((t, i) => t < duration && (!i || t > starts[i - 1])), id)
  }
})

test('Each story has a same-category follow-up and Kalpana leads into Rakesh', () => {
  assert.ok(stories.length >= 36)
  for (const {category} of stories) {
    assert.ok(stories.filter(b => b.category === category).length > 1)
  }
  const lives = stories.filter(b => b.category === 'Real lives')
  assert.equal(lives[lives.findIndex(b => b.id === 'kalpana') + 1].id, 'rakesh')
})
