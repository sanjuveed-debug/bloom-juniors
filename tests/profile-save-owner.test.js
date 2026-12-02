import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { parse } from '@babel/parser'
const source = readFileSync(new URL('../src/services/cloudStore.js', import.meta.url), 'utf8')
const fn = parse(source, { sourceType: 'module' }).program.body.find(node => node.declaration?.id?.name === 'saveCloudProfile').declaration
function harness(userId) {
  const rows = []
  const save = vm.runInNewContext(`(${source.slice(fn.start, fn.end)})`, {
    getCloudUserId: async () => userId, loadCloudGuardian: async () => null,
    supabase: { from: () => ({ upsert: async row => { rows.push(row); return { error: null } } }) },
  })
  return { save, rows }
}
test('a delayed profile write cannot migrate to another signed-in account', async () => {
  for (const owner of ['previous-account', null]) {
    const h = harness('new-account')
    await assert.rejects(h.save({ id: 'child' }, owner), /Account changed/)
    assert.equal(h.rows.length, 0)
  }
})
test('the matching owner can still save without changing the persisted row shape', async () => {
  const h = harness('owner')
  await h.save({ id: 'child', name: 'Synthetic child', ageGroup: 'early' }, 'owner')
  assert.equal(h.rows[0].user_id, 'owner')
  assert.equal(h.rows[0].id, 'child')
})
