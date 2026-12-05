import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { parse } from '@babel/parser'
import { reportSyncError, reportSyncSuccess, SYNC_ERROR_EVENT, SYNC_OK_EVENT } from '../src/utils/syncStatus.js'

test('every eligible blend target and distractor has a bundled picture',()=>{
  const source=fs.readFileSync('src/modules/SoundPop.jsx','utf8')
  const words=[...source.slice(source.indexOf('const BLEND_WORDS_T0'),source.indexOf('function getBlendPool')).matchAll(/word: '([^']+)'/g)].map(match=>match[1])
  const ast=parse(fs.readFileSync('src/components/BlendPicture.jsx','utf8'),{sourceType:'module',plugins:['jsx']})
  const pictures=ast.program.body.find(node=>node.type==='ExportNamedDeclaration').declaration.declarations[0].init.properties
  assert.equal(words.length,32)
  assert.deepEqual(pictures.map(property=>property.key.name).sort(),words.sort())
  assert.ok(pictures.every(property=>['JSXElement','JSXFragment'].includes(property.value.type)))
})
test('backup notices distinguish recoverable cloud failures from failed durable local saves',()=>{
  const previousWindow=globalThis.window,events=[]
  globalThis.window={dispatchEvent:event=>events.push(event)}
  try{
    reportSyncError()
    reportSyncError('This device could not save progress.',{urgent:true})
    reportSyncSuccess()
    assert.equal(events[0].type,SYNC_ERROR_EVENT)
    assert.equal(events[0].detail.urgent,false)
    assert.equal(events[1].detail.urgent,true)
    assert.equal(events[2].type,SYNC_OK_EVENT)
  }finally{globalThis.window=previousWindow}
})
