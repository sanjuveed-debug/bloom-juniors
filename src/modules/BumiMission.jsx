import { useEffect, useRef, useState } from 'react'
import LessonHeader from '../components/LessonHeader.jsx'
import YaagviCharacter from '../components/YaagviCharacter.jsx'
import { useSpeech } from '../hooks/useSpeech.js'
import { useActivityNarration } from '../hooks/useActivityNarration.js'
import { BUMI_CHAPTER_COUNT, getBumiMission, isBumiMission } from '../utils/bumiMissionContent.js'
import { normalizeMission, applyMission, getMissionTrail, missionLevel, missionFreshness } from '../utils/bumiMissions.js'
import './bumi-mission.css'

function MissionScene({ mission, observed, count }) {
  return <div className="bumi-mission-scene" data-theme={mission.theme} data-observed={observed} aria-hidden="true">
    <svg viewBox="0 0 480 230" role="presentation">
      <path d="M0 155Q90 110 180 150T480 138V230H0Z" fill="#b9d4b5"/>
      <circle cx="402" cy="43" r="26" fill={mission.theme==='night'?'#fff3c9':'#f3c563'}/>
      {mission.theme==='bridge'?<><path d="M160 230Q196 148 238 151T322 230" fill="#7cbac9"/><g className="mission-bridge"><path d="M150 169H326" stroke="#977257" strokeWidth="15" strokeLinecap="round"/>{[160,200,240,280,320].map(x=><path key={x} d={`M${x} 169V126`} stroke="#a88467" strokeWidth="8"/>)}<path d="M160 130H320" stroke="#a88467" strokeWidth="6"/></g><g className="mission-traveller"><circle cx="117" cy="127" r="20" fill="#f6ddb5"/><path d="M100 107L96 80M126 107L133 80" stroke="#f6ddb5" strokeWidth="14" strokeLinecap="round"/><circle cx="124" cy="123" r="3" fill="#324b42"/></g></>:mission.theme==='garden'?<><path d="M165 185H315L294 222H186Z" fill="#be825e"/><g className="mission-seedling"><path d="M240 187V117" stroke="#48865b" strokeWidth="10"/><path d="M240 153Q176 153 188 118Q237 113 240 153M240 141Q295 136 288 101Q242 107 240 141" fill="#65a771"/><circle cx="240" cy="105" r="26" fill="#eaaa75"/><circle cx="240" cy="105" r="12" fill="#f5d77d"/></g><g className="mission-water"><path d="M318 77Q295 101 318 106Q341 101 318 77Z" fill="#6db1cf"/></g></>:mission.theme==='night'?<><path d="M67 183L132 144L151 164L84 203Z" fill="#db9d62"/><path d="M144 150L304 53V214L144 171Z" fill="#fff3c9" opacity=".5"/><g className="mission-shadow"><ellipse cx="340" cy="145" rx="32" ry="43" fill="#4d5e68"/><ellipse cx="323" cy="91" rx="12" ry="37" fill="#4d5e68"/><ellipse cx="355" cy="91" rx="12" ry="37" fill="#4d5e68"/></g></>:<><path d="M154 151Q232 122 310 151V207H154Z" fill="#e8c999"/>{Array.from({length:Math.min(12,count||3)},(_,i)=><circle className="mission-scene-token" key={i} cx={182+(i%6)*23} cy={156+Math.floor(i/6)*26} r="9" fill={['#dc8b70','#f3c563','#7caa94'][i%3]}/>)}<text x="235" y="106" fontSize="58" textAnchor="middle">{mission.picture}</text></>}
    </svg>
    <div className="bumi-mission-companion"><YaagviCharacter state={observed?'celebrate':'think'} size="100%"/></div>
  </div>
}

export default function BumiMission({ id = 'bumi-missions', ageGroup = 'early', progress = {}, update, onBack, onLaunch }) {
  const [selectedId] = useState(()=>isBumiMission(id)&&getBumiMission(id).age===ageGroup ? id : getMissionTrail(progress,ageGroup).current?.id)
  const state = selectedId ? normalizeMission(progress.bumiMissions?.[selectedId],selectedId) : null
  const level = state?.updatedAt ? state.level : selectedId ? missionLevel(progress,selectedId) : 1
  const mission = selectedId ? getBumiMission(selectedId,level) : null
  const initialHistory = useRef(progress.learningHistory || {})
  const [freshness] = useState(()=>mission?missionFreshness(progress,selectedId,level):'Practice what you know')
  const [count,setCount] = useState(0)
  const [picked,setPicked] = useState([])
  const [wrong,setWrong] = useState(false)
  const title = useRef(null)
  const speech = useSpeech()
  const round = mission?.rounds[state.round]
  const text = !mission ? 'You explored every mission in this collection. Take a break, or choose a favourite to practise.' : state.phase==='intro'?`${mission.title}. ${mission.intro}`:state.phase==='complete'?`You helped Bumi! ${mission.home}`:state.phase==='observe'?round.explanation:`${mission.theme==='rescue'?mission.intro+' ':''}${round.narration||round.prompt} ${round.options?.join('. ')||''}`
  const voice = useActivityNarration({...speech,cue:`${selectedId}-${state?.round}-${state?.phase}`,text})
  useEffect(()=>{title.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})},[selectedId,state?.round,state?.phase])
  const dispatch = action => update(p=>applyMission(p,selectedId,action))
  const nextStep = () => {setCount(0);setPicked([]);setWrong(false);dispatch({type:'NEXT'})}
  const answer = value => {speech.stopSpeaking();setWrong(value!==round.answer);dispatch({type:'ANSWER',value})}
  const next = getMissionTrail(progress,ageGroup).stops.find(stop=>!stop.done&&stop.id!==selectedId)
  const known = round && initialHistory.current[`missions-${ageGroup}:${round.historyId}`]
  return <main className="bumi-mission-page" data-testid="bumi-mission" data-age={ageGroup}>
    <LessonHeader title="Bumi’s next adventures" voice={voice} onBack={onBack}/>
    <section className="bumi-mission-card">
      {!mission?<><h1 ref={title} tabIndex={-1}>Every mission explored!</h1><p>There are no unseen missions left in this collection. You can take a break or practise a favourite from your trail.</p><button className="mission-primary" onClick={onBack}>Back to my trail</button></>:<>
        <div className="mission-heading"><p>CHAPTER {mission.chapter+1} OF {BUMI_CHAPTER_COUNT} · {state.report?'FAMILIAR MISSION':freshness.toUpperCase()}</p><h1 ref={title} tabIndex={-1}>{mission.title}</h1></div>
        <MissionScene mission={mission} observed={state.phase==='observe'||state.phase==='complete'} count={count}/>
        {state.phase==='intro'?<><button className="mission-primary" onClick={()=>dispatch({type:'START'})}>{state.report?'Practise this mission':'Help Bumi'}</button><p className="mission-small">Three little challenges. Your place stays saved.</p><p className="mission-story">{mission.intro}</p></>:state.phase==='complete'?<>
          <h2>Look what you worked out!</h2><p>You tried your ideas, checked what happened and helped Bumi. Your discovery is saved.</p>
          <aside className="mission-home"><h3>Try it together</h3><p>{mission.home}</p></aside>
          <div className="mission-finish">{next&&<button className="mission-primary" onClick={()=>onLaunch(next.id)}>Next: {next.name} →</button>}<button onClick={onBack}>Finish for now</button><button onClick={()=>{initialHistory.current=progress.learningHistory||{};setCount(0);setPicked([]);setWrong(false);dispatch({type:'PRACTICE'})}}>Practise this mission again</button></div>
        </>:<>
          <ol className="mission-steps" aria-label={`Challenge ${state.round+1} of 3`}>{mission.rounds.map((item,index)=><li key={item.id} aria-current={state.round===index?'step':undefined}>{index<state.results.length?'✓':index+1}<span className="sr-only"> Challenge {index+1}</span></li>)}</ol>
          {mission.theme==='rescue'&&<p className="mission-story">{mission.intro}</p>}
          <p className="mission-small">{known?'A little practice':'A new challenge'} · {state.round+1} of 3</p>
          <h2>{round.prompt}</h2>
          {state.phase==='observe'?<div className="mission-observation" role="status"><h3>You made it happen!</h3><p>{round.explanation}</p><button className="mission-primary" onClick={nextStep}>{state.round===2?'Finish mission':'Next challenge'} →</button></div>:<>
            {round.kind==='choose'?<div className="mission-options">{round.options.map(option=><button key={option} onClick={()=>answer(option)}>{option}</button>)}</div>:round.kind==='count'?<>
              {round.display&&<p className="mission-equation">{round.display}</p>}
              <div className="mission-counter-tray" aria-label={`${count} objects`} role="img">{Array.from({length:count},(_,index)=><span key={index} className="mission-counter" aria-hidden="true">{round.item}</span>)}{count===0&&<span className="mission-small">Tap + to add {round.item}</span>}</div>
              <div className="mission-count-controls"><button aria-label="Remove one object" disabled={count===0} onClick={()=>{setCount(n=>n-1);setWrong(false)}}>−</button><output aria-live="polite">{count}</output><button aria-label="Add one object" disabled={count>=16} onClick={()=>{setCount(n=>n+1);setWrong(false)}}>+</button></div>
              <button className="mission-primary" onClick={()=>answer(count)}>Check my plan</button>
            </>:<>
              <div className="mission-built" aria-live="polite">{round.kind==='word'?picked.map(index=>round.options[index]).join(''):picked.map(index=>round.options[index]).join(' → ')||'Tap the steps in order'}</div>
              <div className={`mission-options ${round.kind==='word'?'mission-letters':''}`}>{round.options.map((option,index)=><button key={index} disabled={picked.includes(index)} onClick={()=>{setPicked(previous=>[...previous,index]);setWrong(false)}} aria-label={round.kind==='word'?`Letter ${option}`:option}>{option}</button>)}</div>
              <div className="mission-build-actions"><button onClick={()=>{setPicked([]);setWrong(false)}} disabled={!picked.length}>Start over</button><button className="mission-primary" onClick={()=>answer(picked.map(index=>round.options[index]).join(round.kind==='word'?'':'|'))}>Check my plan</button></div>
            </>}
            {wrong&&<p className="mission-feedback" role="status">Let’s try another way. {round.hint}</p>}
            <button className="mission-help" onClick={()=>{dispatch({type:'HELP'});speech.speak(round.hint)}}>Hear a clue ♫</button>
            {state.helped&&<p className="mission-small">{round.hint}</p>}
          </>}
        </>}
      </>}
    </section>
  </main>
}
