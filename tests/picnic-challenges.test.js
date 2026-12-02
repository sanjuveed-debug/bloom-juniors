import test from 'node:test'
import assert from 'node:assert/strict'
import {PICNIC_CHALLENGES, makePicnicPack, picnicRounds} from '../src/utils/picnicChallenges.js'
import {newCollection,collectionReducer,getCollectionRounds,normalizeCollection,mergeCollections} from '../src/utils/collectionAdventure.js'
const id='picnic-sharing'
function finish(state){
 for(let i=state.round;i<3;i++){
  const r=getCollectionRounds(state)[i]
  state={...state,counts:r.targets}
  state=collectionReducer(state,{type:'SUBMIT'})
  assert.equal(state.phase,'celebrate')
  state=collectionReducer(state,{type:'NEXT'})
 }
 return state
}
test('every bank challenge has a solvable fair share and accurate leftovers',()=>{
 for(const [key,c] of Object.entries(PICNIC_CHALLENGES)){
  const r=picnicRounds({pack:[key,...Object.keys(PICNIC_CHALLENGES).filter(k=>k!==key).slice(0,2)],visit:1,fruit:'pear'})[0]
  assert.equal(r.targets.reduce((a,b)=>a+b,0),r.total-(c.mode==='leftover'?1:0))
  assert.ok(r.initial.every(n=>n>=0));assert.ok(r.total<=10)
  assert.equal(new Set(r.labels).size,c.friends)
 }
})
test('consecutive packs avoid repeat keys at every level across many visits',()=>{
 for(const tier of [1,2,3]){let last=[];for(let visit=1;visit<40;visit++){
  const pack=makePicnicPack(visit,tier,last)
  assert.equal(new Set(pack).size,3);assert.ok(pack.every(k=>!last.includes(k)))
  assert.ok(pack.some(k=>PICNIC_CHALLENGES[k].mode==='repair'))
  assert.equal(pack.some(k=>PICNIC_CHALLENGES[k].mode==='leftover'),tier>1)
  last=pack
 }}
})
test('legacy save remains playable; repeats adapt gently and preserve the first report',()=>{
 let state=finish(newCollection(id));const first=state.report
 state=collectionReducer(state,{type:'REPLAY'});assert.equal(state.tier,1)
 assert.equal(state.visit,1);const firstPack=state.pack
 state=finish(state);state=collectionReducer(state,{type:'REPLAY'})
  assert.equal(state.tier,2);assert.ok(state.pack.every(k=>!firstPack.includes(k)))
  assert.ok(state.pack.every(k=>!firstPack.some(previous=>previous.split('-').slice(1).join('-')===k.split('-').slice(1).join('-'))))
 assert.equal(state.report,first)
 const entry={state,updatedAt:100,completedAt:50}
 assert.deepEqual(normalizeCollection(entry,id).state.pack,state.pack)
 assert.deepEqual(mergeCollections({[id]:entry})[id].state.pack,state.pack)
 state={...state,phase:'complete',results:state.pack.map((_,round)=>({round,attempts:2,helped:true}))}
 state=collectionReducer(state,{type:'REPLAY'});assert.equal(state.tier,1)
})
test('repair starts uneven and leftover goal requires exactly one saved fruit',()=>{
 const keys=Object.keys(PICNIC_CHALLENGES)
 const repair=keys.find(k=>PICNIC_CHALLENGES[k].mode==='repair')
 const leftover=keys.find(k=>PICNIC_CHALLENGES[k].mode==='leftover')
 const state={...newCollection(id),pack:[leftover,repair,keys.find(k=>k!==leftover&&k!==repair)],visit:2,tier:2}
 const r=getCollectionRounds(state)[0]
 assert.equal(collectionReducer({...state,counts:r.targets.map((n,i)=>n+(i===0?1:0))},{type:'SUBMIT'}).phase,'play')
 assert.equal(collectionReducer({...state,counts:r.targets},{type:'SUBMIT'}).phase,'celebrate')
 assert.notDeepEqual(getCollectionRounds(state)[1].initial,getCollectionRounds(state)[1].targets)
})
