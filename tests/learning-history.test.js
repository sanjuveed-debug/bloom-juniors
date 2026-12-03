import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeLearningHistory, pickFreshQuestions, recordLearning, questionFreshness } from '../src/utils/learningHistory.js'
import { buildTinySession } from '../src/toddler/tinyGameContent.js'
import { pickByLevel } from '../src/ks2/juniorContent.js'

test('unseen questions come before any repeat even across dates and shuffle seeds', () => {
  const pool = Array.from({ length: 12 }, (_, id) => ({ id: String(id) }))
  let progress = {}
  const first = pickFreshQuestions(pool, { moduleId: 'body', size: 8, seed: 1 })
  for (const q of first) progress = recordLearning(progress, 'body', q.id, { firstTry: true }, 100)
  const second = pickFreshQuestions(pool, { history: progress.learningHistory, moduleId: 'body', size: 8, seed: 999 })
  assert.equal(second.slice(0, 4).some(q => first.some(old => old.id === q.id)), false)
  assert.equal(new Set(second.map(q => q.id)).size, 8)
  assert.equal(questionFreshness(progress.learningHistory, 'body', first.map(q => q.id)), 'Practice what you know')
  assert.equal(questionFreshness(progress.learningHistory, 'body', second.map(q => q.id)), 'New ideas and a little practice')
})
test('exposure survives leaving early; exhausted pools use least recently seen content', () => {
  let p = recordLearning({}, 'a', 'one', undefined, 10)
  p = recordLearning(p, 'a', 'two', undefined, 20)
  const pick = pickFreshQuestions(['one', 'two'], { history: p.learningHistory, moduleId: 'a', size: 1 })
  assert.deepEqual(pick, ['one'])
  assert.equal(p.learningHistory['a:one'].answeredAt, 0)
  assert.equal(questionFreshness({}, 'a', ['one']), 'New challenge')
})
test('merge is commutative, preserves concurrent evidence, rejects malformed data and caps storage', () => {
  const a = recordLearning({}, 'body', 'head', { firstTry: true }, 10).learningHistory
  const b = recordLearning({}, 'body', 'eyes', { firstTry: false }, 20).learningHistory
  assert.deepEqual(mergeLearningHistory(a,b), mergeLearningHistory(b,a))
  const seenLater = recordLearning({ learningHistory: a }, 'body', 'head', undefined, 30).learningHistory
  assert.equal(mergeLearningHistory(a,seenLater)['body:head'].answeredAt,10)
  assert.deepEqual(mergeLearningHistory({ bad: { seenAt: 'oops' } }, null, []), {})
  const large = Object.fromEntries(Array.from({ length: 4200 }, (_,i) => [`a:${i}`, {seenAt:i+1}]))
  assert.equal(Object.keys(mergeLearningHistory(large)).length,4096)
  assert.ok(!mergeLearningHistory(large)['a:0'])
  const x={'a:q':{seenAt:20,answeredAt:20,firstTry:true}},y={'a:q':{seenAt:20,answeredAt:20,firstTry:false}}
  assert.deepEqual(mergeLearningHistory(x,y),mergeLearningHistory(y,x))
  assert.equal(mergeLearningHistory(x,y)['a:q'].firstTry,false)
})
test('Tiny and Junior actual session builders consult saved history across days, not only play counters',()=>{
  for(const id of ['alphabet','animals','colours']){
    let p={}
    const first=buildTinySession(id,0,1)
    for(const q of first)p=recordLearning(p,`tiny-${id}`,q.id,undefined,10)
    const second=buildTinySession(id,0,999,p.learningHistory)
    assert.equal(second.some(q=>first.some(old=>old.id===q.id)),false,id)
  }
  let p={}
  const pool=Array.from({length:24},(_,i)=>({id:`q${i}`,level:1}))
  const first=pickByLevel(pool,{played:0,seed:1,size:8})
  for(const q of first)p=recordLearning(p,'junior-science',q.id,undefined,10)
  const second=pickByLevel(pool,{played:0,seed:999,size:8,history:p.learningHistory,moduleId:'junior-science'})
  assert.equal(second.some(q=>first.some(old=>old.id===q.id)),false)
})
test('long question text is remembered with a stable bounded identity',()=>{
  const question='A long word problem '.repeat(30)
  const p=recordLearning({},'wordproblems',question,undefined,10)
  assert.equal(Object.keys(p.learningHistory).length,1)
  assert.ok(Object.keys(p.learningHistory)[0].length<240)
  assert.deepEqual(pickFreshQuestions([question,'unseen'],{moduleId:'wordproblems',history:p.learningHistory,size:1}),['unseen'])
  assert.equal(questionFreshness(p.learningHistory,'wordproblems',[question]),'Practice what you know')
})
