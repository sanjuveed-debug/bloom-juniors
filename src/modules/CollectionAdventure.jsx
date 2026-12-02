import LessonHeader from '../components/LessonHeader.jsx'
import { useActivityNarration } from '../hooks/useActivityNarration.js'
import AdventureFinishChoices from '../components/AdventureFinishChoices.jsx'
import { usePlayDrag } from '../hooks/usePlayDrag.js'
import { useEffect, useRef, useState } from 'react'
import YaagviCharacter from '../components/YaagviCharacter.jsx'
import { useSpeech } from '../hooks/useSpeech.js'
import { COLLECTION_ADVENTURES, normalizeCollection, applyCollectionAction, checkCollection, getCollectionRounds } from '../utils/collectionAdventure.js'
import './collection-adventure.css'

function Fruit({ pear = false }) { return <span aria-hidden="true" data-drag-art className={`collection-fruit ${pear ? 'is-pear' : ''}`} /> }
function Friend({ name }) {
  const i = ['Pip', 'Wren', 'Momo', 'Bo'].indexOf(name)
  return <span aria-hidden="true" className="collection-friend" style={{ backgroundPosition: `${i % 3 * 50}% ${Math.floor(i / 3) * 100}%` }} />
}
export default function CollectionAdventure({ id, progress, update, onBack, onNext = onBack, guest = false }) {
  const config = COLLECTION_ADVENTURES[id]
  const fairPicnic = id === 'picnic-sharing'
  const sharing = id === 'snacks' || fairPicnic
  const { state } = normalizeCollection(progress.collectionAdventures?.[id], id)
  const rounds = getCollectionRounds(state)
  const round = rounds[state.round]
  const fruitName = fairPicnic && state.fruit === 'pear' ? 'pear' : 'apple'
  const fruitPlural = `${fruitName}s`
  const [demonstrating, setDemonstrating] = useState(false)
  const scene = useRef(null)
  const [selectedFruit, setSelectedFruit] = useState(null)
  const [placement, setPlacement] = useState(null)
  const [greeting, setGreeting] = useState(0)
  const { speak, stopSpeaking, speaking, primeSpeech } = useSpeech()
  const complete = state.phase === 'complete', success = state.phase === 'celebrate'
  const dispatch = action => { const at = Date.now(); update(p => applyCollectionAction(p, id, action, at)) }
  const remaining = round.total - state.counts.reduce((a,b) => a+b, 0)
  const place = (fruit, target) => {
    const index = Number(target)
    if (success || complete || demonstrating || remaining <= 0 || !Number.isInteger(index) || index < 0 || index >= round.labels.length) return
    if (id === 'basket' && index !== fruit) return
    dispatch({type:'ADD',index}); setPlacement({index,key:Date.now()}); setSelectedFruit(null)
  }
  const drag = usePlayDrag({enabled:!success && !complete && !demonstrating && remaining > 0,scope:scene,onDrop:place})
  const issues = checkCollection(state)
  const firstIssue = issues.find(i => i.extra || i.missing)
  let message = selectedFruit !== null ? 'Now tap a basket or a plate.' : 'Drag a fruit to a place. Or tap the fruit, then a place.'
  if (state.feedback === 'empty') message = 'Choose something to put in the picnic first.'
  if (state.feedback === 'retry' && firstIssue) message = id === 'basket'
    ? firstIssue.missing ? `Look at the list for ${firstIssue.label}. Your basket needs ${firstIssue.missing} more.` : `There are ${firstIssue.extra} extra ${firstIssue.label}. Put some back.`
    : firstIssue.missing ? `${firstIssue.label} is still waiting for ${firstIssue.missing === 1 ? (round.targets[0] === 1 ? 'an apple' : 'one more apple') : `${firstIssue.missing} more apples`}.` : round.targets[0] === 1 ? `${firstIssue.label} has more than one. Put the extra back for now.` : `${firstIssue.label} has too many. Put ${firstIssue.extra === 1 ? 'one' : firstIssue.extra} back for now.`
  const snacksLeft = round.total - round.targets.reduce((a, b) => a + b, 0)
  if (success) message = id === 'basket' ? 'The basket matches our list. We are ready to go!' : `Everyone has ${['', 'one', 'two', 'three'][round.targets[0]] || round.targets[0]}. ${snacksLeft === 0 ? 'No apples are left over!' : snacksLeft === 1 ? 'One apple is left in the basket!' : `${snacksLeft} apples are left in the basket!`}`
  if (fairPicnic && state.feedback === 'retry') message = round.mode === 'leftover' ? `Keep one ${fruitName} for later. Count each basket: do the friends have the same amount?` : remaining ? `There are ${fruitPlural} still waiting. Share them all, then count each basket.` : `Count the ${fruitPlural} in each basket. Do all friends have the same amount? You can put a ${fruitName} back and share it again.`
  if (fairPicnic && success) message = `Each friend has ${round.targets[0]} ${round.targets[0] === 1 ? fruitName : fruitPlural}, and ${remaining ? `one ${fruitName} is saved for later` : 'none are left'}. That is a fair share! How did you check?`
  if (complete) message = 'You noticed, checked and made it work. Let’s take that idea home.'
  if (demonstrating) message = 'The dotted pictures show what we need. Count each one with me, then try your own answer.'
  if (!success && !complete && !demonstrating && drag.ghost) message = drag.over !== null ? `Let go to place it ${id === 'basket' ? 'with' : 'for'} ${round.labels[Number(drag.over)]}.` : 'Move the fruit to a basket or plate.'
  else if (!success && !complete && !demonstrating && placement && state.feedback !== 'retry') message = id === 'basket' ? `${state.counts[placement.index]} ${round.labels[placement.index]} in the basket. Check the picture list.` : `${round.labels[placement.index]} has ${state.counts[placement.index]} ${state.counts[placement.index] === 1 ? fruitName : fruitPlural}. ${fairPicnic ? 'Do the baskets have the same amount?' : 'Does everyone have one?'}`
  useEffect(() => { if (!placement) return; const timer = setTimeout(() => setPlacement(null), 2600); return () => clearTimeout(timer) }, [placement])
  const spokenInstruction = complete ? `${config.idea} ${config.prompt}` : success || demonstrating || state.feedback === 'retry' || state.feedback === 'empty' ? message : `${round.instruction} ${fairPicnic ? 'Tap an apple, then a friend’s basket. Give one at a time and count each basket.' : id === 'basket' ? 'Look at the picture list. Drag an apple or a pear to its basket. You can tap the fruit, then its basket.' : 'Give each friend one apple. Drag an apple onto a plate. You can tap the apple, then a plate.'} When you are ready, tap Let's check together.`
  const reaction = success || complete ? 'celebrate' : demonstrating || drag.ghost ? 'point' : state.feedback === 'retry' ? 'think' : placement ? 'nod' : greeting ? 'wave' : 'idle'
  useEffect(() => { setDemonstrating(false); setSelectedFruit(null); setPlacement(null); drag.cancel(); stopSpeaking() }, [id, state.round, state.phase, stopSpeaking])
  const voice = useActivityNarration({ cue: `${id}-${state.round}-${state.phase}-${state.attempts}-${state.feedback}-${demonstrating}-${fruitName}`, text: fairPicnic ? spokenInstruction.replaceAll('apple', fruitName) : spokenInstruction, speak, stopSpeaking, primeSpeech })
  return <main className={`collection-page ${fairPicnic ? 'fair-picnic-page' : ''}`}>
    <LessonHeader onBack={onBack} voice={voice}/>
    {fairPicnic && !complete && !success && <div className="picnic-food-choice" role="group" aria-label="Choose picnic food"><span>What shall we take?</span>{['apple','pear'].map(fruit => <button key={fruit} aria-pressed={fruitName===fruit} onClick={()=>{setSelectedFruit(null);dispatch({type:'FRUIT',fruit})}}><Fruit pear={fruit==='pear'}/>{fruit==='apple'?'Apples':'Pears'}</button>)}</div>}
    <section ref={scene} className={`collection-scene ${success ? 'collection-success' : ''}`}>
      <div className="collection-heading"><p>THE WILLOW CLEARING · {complete ? 'DISCOVERED' : `${state.round + 1} OF ${rounds.length}`}</p><h1>{complete ? config.title : round.title}</h1><p>{complete ? config.idea : round.instruction}</p></div>
      <aside className="collection-guide"><button aria-label="Say hello to Bumi" onClick={() => setGreeting(n => n + 1)}><YaagviCharacter size={115} attentionTarget={drag.ghost ? { x: drag.ghost.x, y: drag.ghost.y } : null} state={reaction} reactionKey={`${state.round}-${state.attempts}-${state.feedback}-${demonstrating}-${greeting}-${placement?.key}`} talking={speaking} /></button><p role="status" aria-live="polite">{message}</p></aside>
      {complete ? <div className="collection-complete"><span className="collection-seal" aria-hidden="true">✓</span><h2>A little idea for the real world</h2><p>{config.prompt}</p><p className="collection-small">{guest ? 'Your grown-up can see this discovery without an account.' : 'Your grown-up can find the first-visit recap in Parents \u2192 Weekly Story.'}</p><AdventureFinishChoices nextLabel={guest ? 'See our discovery \u2192' : id === 'basket' ? 'Next: Share the Snacks \u2192' : 'Next: Sound Pop \u2192'} onContinue={() => { stopSpeaking(); onNext() }} onFinish={() => { stopSpeaking(); onBack() }} replayLabel={fairPicnic ? 'Try a new picnic' : 'Play again'} onReplay={() => dispatch({ type: 'REPLAY' })} /></div> : <>
        {id === 'basket' && <div className="collection-list" aria-label="Our picnic list"><strong>OUR PICTURE LIST</strong>{round.labels.map((label, i) => <div key={label}><span>{round.targets[i]} {label}</span><span className="collection-fruits">{Array.from({length:round.targets[i]}, (_, j) => <Fruit key={j} pear={i === 1} />)}</span></div>)}</div>}
        {sharing && <div className="collection-list"><strong>{fruitPlural.toUpperCase()} {round.mode === 'leftover' ? success ? 'SAVED FOR LATER' : 'IN THE PICNIC BASKET' : 'LEFT TO SHARE'}: {remaining}</strong><span className="collection-fruits">{Array.from({length:remaining}, (_, j) => <Fruit key={j} pear={fairPicnic && fruitName === 'pear'}/>)}</span></div>}
        {!success && <div className="collection-pantry" aria-label="Fruit to take"><p>TAKE A FRUIT <span>Drag it, or tap then choose a place.</span></p><div>{(id === 'basket' ? [0,1] : [0]).map(fruit => <button key={fruit} className={`collection-drag-source ${selectedFruit === fruit ? 'selected' : ''}`} disabled={demonstrating || remaining <= 0} aria-pressed={selectedFruit === fruit} aria-label={`Take ${fruit ? 'a pear' : fruitName === 'pear' ? 'a pear' : 'an apple'}`} {...drag.bind(fruit)} onClick={()=>setSelectedFruit(selectedFruit===fruit?null:fruit)}><Fruit pear={fruit===1 || fairPicnic && fruitName === 'pear'}/><span>{fruit ? 'Pear' : fruitName === 'pear' ? 'Pear' : 'Apple'}</span><b aria-hidden="true">&#8599;</b></button>)}</div></div>}
        <div className={`collection-stations ${sharing ? 'sharing' : ''}`}>
          {round.labels.map((label, i) => <section key={label} className={`collection-station ${state.feedback === 'retry' && (issues[i].missing || issues[i].extra) ? 'needs-check' : ''}`} aria-label={id === 'basket' ? `${label} in our basket` : `${label}'s place`}
            data-play-drop={i} data-drop-active={drag.over === String(i) ? 'true' : undefined}>

            {sharing && <Friend name={label} />}<h2>{label}{fairPicnic ? '’s basket' : ''}</h2>
            <button type="button" disabled={success || demonstrating} onClick={()=>{if(selectedFruit!==null)place(selectedFruit,String(i));else if(state.counts[i]>0)dispatch({type:'REMOVE',index:i})}} className={`collection-answer ${placement?.index === i ? 'just-placed' : ''} ${demonstrating ? 'show-demo' : ''}`} aria-label={(guest || fairPicnic) && !demonstrating ? `${selectedFruit!==null ? `Add ${fruitName === 'apple' ? 'an apple' : 'a pear'} to` : state.counts[i] ? `Remove ${fruitName === 'apple' ? 'an apple' : 'a pear'} from` : `Give ${fruitName === 'apple' ? 'an apple' : 'a pear'} to`} ${label}` : demonstrating ? `Example: ${round.targets[i]} ${label}` : `${state.counts[i]} placed`}>
              {(demonstrating ? Array.from({length:round.targets[i]}) : Array.from({length:state.counts[i]})).map((_, j) => <Fruit key={`${j}-${j===state.counts[i]-1?placement?.key:0}`} pear={id === 'basket' && i === 1 || fairPicnic && fruitName === 'pear'} />)}
              {!demonstrating && state.counts[i] === 0 && <span>Put here</span>}
            </button>
            {!success && <div className="collection-controls"><button aria-label={`Remove one from ${label}`} disabled={demonstrating || !state.counts[i]} onClick={() => dispatch({type:'REMOVE',index:i})}>−</button><span>{state.counts[i]}</span><button aria-label={`Add one to ${label}`} disabled={demonstrating || state.counts.reduce((a,b) => a+b,0) >= round.total} onClick={() => dispatch({type:'ADD',index:i})}>+</button></div>}
          </section>)}
        </div>
        <div className="collection-actions">{success ? <button className="collection-primary" onClick={() => dispatch({type:'NEXT'})}>{state.round < rounds.length - 1 ? 'Try a new arrangement →' : 'Take the idea home →'}</button> : demonstrating ? <button className="collection-primary" onClick={() => setDemonstrating(false)}>Now I’ll try</button> : <><button className="collection-primary" onClick={() => dispatch({type:'SUBMIT'})}>Let’s check together ✓</button><button className="collection-secondary" onClick={() => { dispatch({type:'HELP'}); setDemonstrating(true) }}>Show me how</button></>}</div>
      </>}
      <footer>{guest ? 'Take your time. This sample stays in this browser.' : 'Your adventure belongs to this child profile.'}</footer>
    </section>
    {drag.ghost && <div className="collection-drag-ghost" style={drag.ghost.style}><Fruit pear={drag.ghost.payload===1 || fairPicnic && fruitName === 'pear'}/></div>}
  </main>
}
