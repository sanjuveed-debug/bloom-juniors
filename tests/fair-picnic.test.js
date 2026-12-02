import test from 'node:test'
import assert from 'node:assert/strict'
import { newCollection, collectionReducer, applyCollectionAction, normalizeCollection, mergeCollections } from '../src/utils/collectionAdventure.js'
import { getClassLessonSteps } from '../src/utils/classroomLesson.js'
import { parentLearningSnapshot } from '../src/utils/parentLearningSnapshot.js'
import { resumeDiscovery } from '../src/utils/resumeDiscovery.js'
const id='picnic-sharing'
test('an uneven full picnic needs repair; moving an apple creates a fair share',()=>{
 let s=newCollection(id)
 for(const index of [0,0,0,1]) s=collectionReducer(s,{type:'ADD',index})
 s=collectionReducer(s,{type:'SUBMIT'})
 assert.equal(s.phase,'play');assert.equal(s.feedback,'retry')
 s=collectionReducer(s,{type:'REMOVE',index:0})
 s=collectionReducer(s,{type:'ADD',index:1})
 s=collectionReducer(s,{type:'SUBMIT'})
 assert.equal(s.phase,'celebrate');assert.deepEqual(s.counts,[2,2])
 assert.equal(s.results[0].attempts,2)
})
test('all three picnics persist, resume, report and replay without a second session',()=>{
 const at=Date.now();let p={}
 const act=action=>p=applyCollectionAction(p,id,action,at)
 for(const counts of [[2,2],[2,2,2],[1,1,1,1]]){
  counts.forEach((n,index)=>{for(let j=0;j<n;j++)act({type:'ADD',index})})
  assert.equal(resumeDiscovery(p).id,id)
  act({type:'SUBMIT'});act({type:'NEXT'})
 }
 assert.equal(normalizeCollection(p.collectionAdventures[id],id).state.phase,'complete')
 assert.equal(p.sessions.length,1)
 assert.equal(getClassLessonSteps(p,[id,'snacks'])[0].done,true)
 assert.equal(getClassLessonSteps(p,[id,'snacks'])[1].done,false)
 assert.match(parentLearningSnapshot(p).completed,/3 of 3/)
 act({type:'REPLAY'})
 assert.equal(p.sessions.length,1)
 assert.equal(mergeCollections(p.collectionAdventures)[id].state.report.results.length,3)
})
