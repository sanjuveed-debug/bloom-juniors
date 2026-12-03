import { getBumiMission, getBumiMissionInfo, isBumiMission, BUMI_MISSION_IDS, missionIdsFor } from './bumiMissionContent.js'
import { recordLearning, questionFreshness } from './learningHistory.js'
import { recordJourneyTelemetry, recordActivationTelemetry } from './retentionTelemetry.js'
import { formatLocalDate } from './date.js'
import { hasCompletedFirstMission } from './returnReminder.js'

const time = value => Number.isFinite(value) && value > 0 ? value : 0
const levelOf = level => [1,2,3].includes(level) ? level : 1
const resultsOf = (value, id, level) => {
  const results=[]
  for(const [index,item]of (Array.isArray(value)?value:[]).entries()){
    if(index>=3||item?.id!==`${id}:level-${level}:step-${index}`||typeof item.firstTry!=='boolean'||typeof item.helped!=='boolean')break
    results.push({id:item.id,firstTry:item.firstTry&&!item.helped,helped:item.helped})
  }
  return results
}
export function normalizeMission(value, id) {
  const source=value&&typeof value==='object'?value:{}
  const level=levelOf(source.level)
  if(!isBumiMission(id))return null
  let results=resultsOf(source.results,id,level)
  const reportLevel=levelOf(source.report?.level), reportResults=resultsOf(source.report?.results,id,reportLevel)
  const report=time(source.report?.at)&&reportResults.length===3?{at:source.report.at,level:reportLevel,results:reportResults}:null
  const phase=source.phase==='complete'&&results.length===3?'complete':source.phase==='observe'&&results.length>0?'observe':source.phase==='play'&&results.length<3?'play':'intro'
  if(phase==='intro')results=[]
  return {level,phase,results,round:phase==='observe'||phase==='complete'?Math.max(0,results.length-1):Math.min(2,results.length),attempts:Math.min(100,Math.max(0,Math.floor(Number(source.attempts)||0))),helped:source.helped===true,updatedAt:time(source.updatedAt),report}
}
export function mergeBumiMissions(...sources) {
  const merged={}
  for(const id of BUMI_MISSION_IDS){
    const entries=sources.filter(source=>source?.[id]).map(source=>normalizeMission(source[id],id))
    if(!entries.length)continue
    entries.sort((a,b)=>b.updatedAt-a.updatedAt||b.results.length-a.results.length||JSON.stringify(a).localeCompare(JSON.stringify(b)))
    const report=entries.map(entry=>entry.report).filter(Boolean).sort((a,b)=>a.at-b.at||JSON.stringify(a).localeCompare(JSON.stringify(b)))[0]||null
    merged[id]={...entries[0],report}
  }
  return merged
}
export function missionLevel(progress,id) {
  const mission=getBumiMissionInfo(id)
  if(!mission)return 1
  const previous=missionIdsFor(mission.age).filter(other=>getBumiMissionInfo(other).theme===mission.theme&&getBumiMissionInfo(other).chapter<mission.chapter)
    .map(other=>normalizeMission(progress.bumiMissions?.[other],other).report).filter(Boolean).at(-1)
  // A harder task follows demonstrated independent answers, never just a play count.
  return previous?Math.min(3,previous.level+(previous.results.filter(result=>result.firstTry&&!result.helped).length>=2?1:0)):1
}
export function getMissionTrail(progress={},age='early') {
  const stops=missionIdsFor(age).map((id,index)=>{
    const state=normalizeMission(progress.bumiMissions?.[id],id)
    const mission=getBumiMissionInfo(id)
    return {id,name:mission.title,note:mission.note,art:mission.art,number:index+1,done:Boolean(state.report),resuming:state.updatedAt>0&&!state.report,chapter:mission.chapter+1}
  })
  const current=stops.find(stop=>stop.resuming)||stops.find(stop=>!stop.done)||null
  return {stops,current,completed:stops.filter(stop=>stop.done).length,total:stops.length,chapter:'Bumi’s next adventures'}
}
export function applyMission(progress,id,action,at=Date.now()) {
  if(!isBumiMission(id)||!time(at))return progress
  const previous=normalizeMission(progress.bumiMissions?.[id],id)
  let state={...previous}
  if(action.type==='START'&&state.phase==='intro') {
    state.level=state.updatedAt?state.level:missionLevel(progress,id)
    state.phase='play'
  } else if(action.type==='HELP'&&state.phase==='play')state.helped=true
  else if(action.type==='ANSWER'&&state.phase==='play') {
    const round=getBumiMission(id,state.level).rounds[state.round]
    if(action.value!==round.answer)state.attempts++
    else {state.results=[...state.results,{id:round.id,firstTry:state.attempts===0&&!state.helped,helped:state.helped}];state.phase='observe'}
  } else if(action.type==='NEXT'&&state.phase==='observe') {
    if(state.results.length===3){state.phase='complete';state.report=state.report||{at,level:state.level,results:state.results}}
    else {state.phase='play';state.round++;state.attempts=0;state.helped=false}
  } else if(action.type==='PRACTICE'&&state.phase==='complete')state={...state,phase:'intro',round:0,results:[],attempts:0,helped:false}
  else return progress
  let next={...progress,bumiMissions:{...progress.bumiMissions,[id]:{...state,updatedAt:at}}}
  if(state.phase==='complete'&&!previous.report)next.sessions=[...(progress.sessions||[]),{module:'bumi-missions',activityId:`${id}-first`,date:at,total:3,correct:state.results.filter(result=>result.firstTry).length,stars:0,unscored:true}].slice(-50)
  const event=action.type==='START'?'bumi_mission_started':state.phase==='complete'&&!previous.report?'bumi_mission_completed':null
  const timezone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'
  if(event)next.retentionTelemetry=recordJourneyTelemetry(progress.retentionTelemetry,{type:event,module:id,action:state.report&&action.type==='START'?'practice':'new',date:formatLocalDate(at),at,timezone})
  if(state.phase==='complete'&&!previous.report&&!hasCompletedFirstMission(progress)&&!progress.storyAdventure?.report)next.retentionTelemetry=recordActivationTelemetry(next.retentionTelemetry,{type:'activation_first_mission_completed',module:id,date:formatLocalDate(at),at,timezone})
  const round=getBumiMission(id,state.level).rounds[state.round]
  if(state.phase==='play')next=recordLearning(next,`missions-${getBumiMission(id).age}`,round.historyId,undefined,at)
  if(action.type==='ANSWER')next=recordLearning(next,`missions-${getBumiMission(id).age}`,round.historyId,{firstTry:action.value===round.answer&&state.attempts===0&&!state.helped},at)
  return next
}
export function missionFreshness(progress,id,level) {
  const mission=getBumiMission(id,level)
  return questionFreshness(progress.learningHistory,`missions-${mission.age}`,mission.rounds.map(round=>round.historyId))
}
