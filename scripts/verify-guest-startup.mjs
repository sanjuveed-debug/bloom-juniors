// Inspect the real production graph; dynamic account imports remain allowed.
import { readFile, readdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { parseAst } from 'rollup/parseAst'
const files = await readdir('dist/assets')
const moduleFor = prefix => {
  const names = files.filter(name => name.startsWith(prefix) && name.endsWith('.js'))
  assert.equal(names.length, 1, `one ${prefix} production module`)
  return names[0]
}
const visit = async (name, seen) => {
  if (seen.has(name)) return
  seen.add(name)
  assert.ok(files.includes(name))
  const source = await readFile(`dist/assets/${name}`, 'utf8')
  for (const entry of parseAst(source).body) if (entry.source?.value?.startsWith('./') && entry.source.value.endsWith('.js')) await visit(entry.source.value.slice(2), seen)
}
for (const prefix of ['PlayStory-', 'PlayPicnic-', 'PlayFloat-', 'PlayShadow-', 'PlayMix-', 'PlayMaths-', 'CheckPhonics-']) {
  const graph = new Set()
  await visit(moduleFor('main-'), graph)
  await visit(moduleFor(prefix), graph)
  assert.equal([...graph].some(name => name.startsWith('supabase-')), false, `${prefix} must not eagerly load the account SDK`)
}
console.log('PASS: production entry and all seven free samples have no static Supabase dependency; account imports remain lazy.')
