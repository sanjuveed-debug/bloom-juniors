import test from 'node:test'
import assert from 'node:assert/strict'
import { BUMI_MISSION_IDS, getBumiMission, missionIdsFor } from '../src/utils/bumiMissionContent.js'
import { applyMission, getMissionTrail, missionLevel, mergeBumiMissions, normalizeMission } from '../src/utils/bumiMissions.js'
import { mergeProgress } from '../src/services/cloudStore.js'
import { hydrateProgressData } from '../src/hooks/useProgress.js'
import { getChildJourney } from '../src/utils/childJourney.js'

function finish(p,id,{help=false,wrong=false}={}){
  let at=100+Object.keys(p.bumiMissions||{}).length*100
  p=applyMission(p,id,{type:'START'},at++)
  for(let index=0;index<3;index++){
    const state=normalizeMission(p.bumiMissions[id],id),round=getBumiMission(id,state.level).rounds[index]
    if(help)p=applyMission(p,id,{type:'HELP'},at++)
    if(wrong)p=applyMission(p,id,{type:'ANSWER',value:'wrong'},at++)
    p=applyMission(p,id,{type:'ANSWER',value:round.answer},at++)
    p=applyMission(p,id,{type:'NEXT'},at++)
  }
  return p
}
test('families who completed the original 18 continue at mission 19 with their reports intact',()=>{
  for(const age of ['toddler','early','junior']){
    const ids=missionIdsFor(age)
    let progress={}
    for(const id of ids.slice(0,18))progress=finish(progress,id)
    const saved=JSON.parse(JSON.stringify(progress)),trail=getMissionTrail(saved,age)
    assert.equal(trail.completed,18)
    assert.equal(trail.total,36)
    assert.equal(trail.current.id,ids[18])
    assert.deepEqual(saved.bumiMissions,progress.bumiMissions)
    const prior=new Set(ids.slice(0,18).flatMap(id=>[1,2,3].flatMap(level=>getBumiMission(id,level).rounds.map(round=>round.historyId))))
    for(const id of ids.slice(18))for(const level of [1,2,3]){
      assert.ok(getBumiMission(id,level).rounds.filter(round=>!prior.has(round.historyId)).length>=2,`${id}: new tasks, not a renamed old mission`)
    }
  }
})
test('108 age-specific missions have solvable, distinct content and accessible counter limits',()=>{
  const positions=new Set()
  assert.equal(BUMI_MISSION_IDS.length,108)
  assert.equal(new Set(BUMI_MISSION_IDS).size,108)
  for(const id of BUMI_MISSION_IDS)for(const level of [1,2,3]){
    const mission=getBumiMission(id,level)
    assert.equal(mission.rounds.length,3)
    assert.ok(mission.intro&&mission.home&&mission.title)
    for(const round of mission.rounds){
      assert.ok(round.prompt&&round.hint&&round.explanation&&round.historyId)
      if(round.kind==='choose'){assert.ok(round.options.includes(round.answer));positions.add(round.options.indexOf(round.answer))}
      if(round.kind==='count')assert.ok(round.answer>=0&&round.answer<=16)
      if(round.kind==='word')assert.deepEqual([...round.answer].sort(),[...round.options].sort())
      if(round.kind==='order')assert.deepEqual(round.answer.split('|').sort(),[...round.options].sort())
    }
  }
  assert.equal(getBumiMission('mission-bad'),null)
  assert.ok(positions.size>=3,'Correct answers do not share a predictable position')
})
test('support levels change the task without disguising the same word as unseen content',()=>{
  const id='mission-early-words-1',supported=getBumiMission(id,1),independent=getBumiMission(id,2)
  assert.ok(supported.rounds[0].prompt.includes('ship'))
  assert.equal(independent.rounds[0].prompt.includes('ship'),false)
  assert.ok(independent.rounds[0].narration.includes('ship'))
  assert.equal(supported.rounds[0].historyId,independent.rounds[0].historyId)
  assert.equal(supported.rounds[1].options.length,2)
  assert.equal(independent.rounds[1].options.length,3)
  assert.deepEqual(getBumiMission(id,2),independent,'Reload rebuilds the identical task and answer layout')
})
test('one real completion advances; opening, wrong answers and duplicate actions do not',()=>{
  const id=missionIdsFor('early')[0]
  let p=applyMission({},id,{type:'START'},10)
  assert.equal(getMissionTrail(p).completed,0)
  p=applyMission(p,id,{type:'ANSWER',value:'wrong'},11)
  assert.equal(p.bumiMissions[id].phase,'play')
  assert.equal(p.bumiMissions[id].round,0)
  const round=getBumiMission(id).rounds[0]
  p=applyMission(p,id,{type:'ANSWER',value:round.answer},12)
  assert.equal(p.bumiMissions[id].results[0].firstTry,false)
  assert.equal(applyMission(p,id,{type:'ANSWER',value:round.answer},13),p)
  p=applyMission(p,id,{type:'NEXT'},14)
  assert.equal(p.bumiMissions[id].round,1)
  assert.equal(applyMission(p,id,{type:'NEXT'},15),p)
  const completed=finish({},id)
  assert.equal(getMissionTrail(completed).completed,1)
  assert.equal(getMissionTrail(completed).current.id,missionIdsFor('early')[1])
  assert.equal(completed.sessions.length,1)
  assert.equal(completed.retentionTelemetry.events.filter(event=>event.type==='bumi_mission_completed').length,1)
  assert.equal(completed.retentionTelemetry.events.filter(event=>event.type==='activation_first_mission_completed').length,1)
  assert.equal(applyMission(completed,id,{type:'NEXT'},999),completed)
})
test('difficulty follows independent evidence; supported completions do not raise it',()=>{
  for(const age of ['toddler','early','junior']){
    const ids=missionIdsFor(age),first=ids[0],second=ids[6]
    const independent=finish({},first)
    assert.equal(missionLevel(independent,second),2)
    assert.equal(missionLevel(finish({},first,{help:true}),second),1)
    assert.equal(missionLevel(finish({},first,{wrong:true}),second),1)
    const continued=applyMission(independent,second,{type:'START'},999)
    assert.equal(continued.bumiMissions[second].level,2)
  }
})
test('saved rounds and exposure survive hydration, reload and cloud merge; no extra rewards',()=>{
  const id=missionIdsFor('toddler')[0]
  const local=applyMission({},id,{type:'START'},10)
  const cloud=finish({},missionIdsFor('toddler')[1])
  const merged=mergeProgress(local,cloud)
  assert.equal(merged.bumiMissions[id].phase,'play')
  assert.ok(Object.keys(merged.learningHistory).length>=4)
  assert.equal(hydrateProgressData(merged).bumiMissions[id].phase,'play')
  assert.equal(getChildJourney(merged,'toddler').current.id,id)
  const done=finish({},id)
  const practice=applyMission(done,id,{type:'PRACTICE'},999)
  assert.equal(mergeBumiMissions(done.bumiMissions,practice.bumiMissions)[id].phase,'intro')
  assert.ok(mergeBumiMissions(done.bumiMissions,local.bumiMissions)[id].report)
  const replayed=finish(practice,id)
  assert.equal(replayed.sessions.length,1)
  assert.equal(replayed.stars,undefined)
})
test('the same first mission completed on two offline devices counts once after sync',()=>{
  const id=missionIdsFor('early')[0]
  const first=finish({},id),second=finish({},id)
  second.sessions=second.sessions.map(session=>({...session,date:session.date+1000}))
  const merged=mergeProgress(first,second)
  assert.equal(merged.sessions.filter(session=>session.activityId===`${id}-first`).length,1)
  assert.ok(merged.bumiMissions[id].report)
})
test('every collection has an honest finite end; review is explicit and content identities do not change with a title',()=>{
  for(const age of ['toddler','early','junior']){
    let p={}
    for(const id of missionIdsFor(age))p=finish(p,id)
    const trail=getMissionTrail(p,age)
    assert.equal(trail.current,null)
    assert.equal(trail.completed,36)
    assert.equal(trail.total,36)
    assert.equal(p.sessions.length,36)
    const a=getBumiMission(`mission-${age}-garden-0`),b=getBumiMission(`mission-${age}-garden-1`)
    assert.equal(a.rounds[0].historyId,b.rounds[0].historyId,'Same question stays familiar in a different mission')
  }
  assert.deepEqual(mergeBumiMissions({bad:{report:{at:10}}}),{})
})
test('returning children see new missions before repeating the first trail; an unfinished discovery is preserved',()=>{
  for(const[age,module]of [['toddler','alphabet'],['early','phonics'],['junior','timestables']]){
    const progress={[module]:{played:3}}
    assert.equal(getChildJourney(progress,age).current.id,missionIdsFor(age)[0])
    assert.equal(getChildJourney({...progress,[module]:{played:0},sessions:Array.from({length:3},(_,i)=>({module,date:100+i}))},age).current.id,missionIdsFor(age)[0])
  }
})
