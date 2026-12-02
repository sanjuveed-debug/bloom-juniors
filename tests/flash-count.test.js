import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const source = fs.readFileSync(new URL('../src/components/SubitisingFlash.jsx', import.meta.url), 'utf8')
const makeRound = source.slice(source.indexOf('function makeRound('), source.indexOf('\nexport default'))

for (const random of [() => 0, () => 0.999999, Math.random]) {
  test(`Flash Count has exactly the requested objects and three finite choices (${random()})`, () => {
    const math = Object.create(Math)
    math.random = random
    const rounds = vm.runInNewContext(`${makeRound}; Array.from({length: 80}, (_, i) => makeRound(i % 8))`, { Math: math }, { timeout: 1000 })
    for (const round of rounds) {
      assert.equal(round.positions.length, round.n)
      assert.equal(new Set(round.options).size, 3)
      assert.ok(round.options.includes(round.n))
      assert.ok(round.options.every(n => Number.isInteger(n) && n >= 1 && n <= 8))
      for (const [i, p] of round.positions.entries()) {
        assert.ok(p.x >= 8 && p.x <= 82 && p.y >= 8 && p.y <= 78)
        assert.ok(round.positions.slice(i + 1).every(q => Math.hypot(p.x - q.x, p.y - q.y) > 22))
      }
    }
  })
}
