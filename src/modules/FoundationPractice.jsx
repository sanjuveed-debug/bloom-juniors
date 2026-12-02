import { useState } from 'react'
import LessonHeader from '../components/LessonHeader.jsx'
import AdventureFinishChoices from '../components/AdventureFinishChoices.jsx'
import ActivityArtwork from '../components/ActivityArtwork.jsx'
import SeedStoryScene from '../components/SeedStoryScene.jsx'
import { useSpeech } from '../hooks/useSpeech.js'
import { useActivityNarration } from '../hooks/useActivityNarration.js'
import { PRACTICE_ACTIVITIES, normalizePractice, applyPractice } from '../utils/foundationPractice.js'
import { practiceSet } from '../utils/practiceContent.js'
import './foundation-practice.css'

export default function FoundationPractice({ id, progress = {}, update, onBack, onNext, nextLabel }) {
  const activity = PRACTICE_ACTIVITIES[id]
  const state = normalizePractice(progress.foundationPractice?.[id], id)
  // Each replay is a new visit with new words, bonds or a new story.
  const set = practiceSet(id, state.visit, activity.rounds)
  const rounds = set.rounds
  const story = set.story
  const item = rounds[state.round]
  const speech = useSpeech()
  const [response, setResponse] = useState(id === 'number-bonds' ? 0 : '')
  const complete = state.phase === 'complete'
  const listOf = words => words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]
  const invitation = id === 'reading-practice' ? story.invitation : id === 'word-builder' ? 'Can you turn sounds into a word?' : 'Can you fill every space?'
  const discovery = id === 'reading-practice' ? story.discovery : id === 'word-builder' ? `You built ${listOf(rounds.map(r => r.answer))} with letters.` : `You found different ways to make ${listOf([...new Set(rounds.map(r => r.whole))].sort((a, b) => a - b).map(String))}.`
  const homePrompt = id === 'reading-practice' ? story.prompt : id === 'word-builder' ? activity.prompt.replace('Say cat', `Say ${rounds[0].answer}`) : activity.prompt
  const storyArt = stage => story?.id === 'seed' ? <SeedStoryScene stage={stage}/> : <div className="practice-picture" role="img" aria-label={story?.title}>{story?.picture}</div>
  const levelBadge = set.level > 1 && <p className="practice-level" data-testid="practice-level">{set.level === 3 ? '⭐⭐⭐ Big challenge' : '⭐⭐ New challenge'}</p>
  const counters = state.phase === 'review' ? item.answer : response
  const explanation = id === 'number-bonds' ? `${item.part} and ${item.answer} together make ${item.whole}. ${item.part} + ${item.answer} = ${item.whole}.` : item.explanation
  const instruction = id === 'reading-practice' ? item.prompt : id === 'word-builder' ? `Build ${item.answer}. ${item.clue}. Say the word slowly and choose its letters.` : `There are ${item.whole} spaces and ${item.part} counters. How many more counters make ${item.whole}?`
  const text = complete ? `${activity.title} is finished. ${homePrompt}` : state.phase === 'intro' ? activity.intro : state.phase === 'review' ? explanation : instruction
  const voice = useActivityNarration({ ...speech, cue: `${id}-${state.round}-${state.phase}`, text })
  const dispatch = action => update(p => applyPractice(p, id, action))
  const next = () => { setResponse(id === 'number-bonds' ? 0 : ''); dispatch({ type: 'NEXT' }) }
  const check = value => { speech.stopSpeaking(); dispatch({ type: 'ANSWER', value }) }
  return <main className="practice-page">
    <LessonHeader title="Read, build and count" voice={voice} onBack={onBack}/>
    <section className="practice-card" aria-label={activity.title}>
      <p className="practice-kicker">Let’s try an idea</p>
      <h1>{activity.title}</h1>
      {state.phase === 'intro' ? <>
        <div className="practice-invitation-art">{id === 'reading-practice' ? storyArt(undefined) : <ActivityArtwork id={id}/>}</div>
        {levelBadge}<h2>{invitation}</h2><p>{id === 'reading-practice' ? 'Read or listen with me. Then look for clues.' : id === 'word-builder' ? 'Hear a word. Pick its letters. Say it together.' : 'Add counters to the empty spaces. How many do you need?'}</p><p className="practice-small">Take your time. A grown-up can help.</p>
        <button className="practice-primary" onClick={() => dispatch({ type: 'START' })}>Let's begin</button>
      </> : complete ? <>
        <div className="practice-invitation-art">{id === 'reading-practice' ? storyArt(2) : <ActivityArtwork id={id}/>}</div>
        <h2>{discovery}</h2><p>What would you like to try away from the screen?</p>
        <div className="practice-home"><h2>Try it together</h2><p>{homePrompt}</p></div>
        <AdventureFinishChoices nextLabel={nextLabel} onContinue={onNext} onFinish={onBack} onReplay={() => { setResponse(id === 'number-bonds' ? 0 : ''); dispatch({ type: 'REPLAY' }) }}/>
      </> : <>
        <ol className="practice-trail" aria-label={`Step ${state.round + 1} of ${rounds.length}`}>{rounds.map((round, index) => <li key={round.id} aria-current={index === state.round ? 'step' : undefined} className={index < state.results.length ? 'tried' : ''}><span aria-hidden="true">{index < state.results.length ? '✓' : index + 1}</span><span className="sr-only">Step {index + 1}{index < state.results.length ? ', tried' : ''}</span></li>)}</ol>
        {id === 'reading-practice' && <article className="practice-story" aria-label="Story text"><h2>{story.title}</h2>{storyArt(Math.min(state.round, 2))}{story.lines.map(line => <p key={line}>{line}</p>)}<button onClick={() => speech.speak(story.lines.join(' '))}>Hear the story</button><p className="practice-small">Read together or listen.</p></article>}
        {id === 'word-builder' && <>
          <div className="practice-picture" role="img" aria-label={item.clue}>{item.picture}</div>
          <p>{item.clue}</p><button onClick={() => speech.speak(item.answer)}>Hear the word</button>
        </>}
        <h2>{id === 'reading-practice' ? item.prompt : id === 'word-builder' ? 'Which letters build this word?' : `${item.part} + ? = ${item.whole}`}</h2>
        {id === 'number-bonds' && <>
          <div className="practice-frame" role="img" aria-label={`${item.whole} spaces: ${item.part} green counters, ${counters} orange counters added`}>
            {Array.from({ length: item.whole }, (_, index) => <span key={index} className={index < item.part ? 'given' : index < item.part + counters ? 'added' : ''}><i/></span>)}
          </div>
          <p>Green counters are already here. Orange counters are the part you add.</p>
          {state.phase === 'try' && <div className="practice-counter"><button aria-label="Remove a counter" disabled={response === 0} onClick={() => setResponse(n => n - 1)}>−</button><output aria-live="polite">{response} added</output><button aria-label="Add a counter" disabled={response >= item.whole - item.part} onClick={() => setResponse(n => n + 1)}>+</button></div>}
        </>}
        {state.phase === 'review' ? <>
          <p className="practice-feedback" role="status">{explanation}</p><button className="practice-primary" onClick={next}>{state.round === rounds.length - 1 ? 'Finish practice' : 'Next step'}</button>
        </> : <>
          {id === 'reading-practice' ? <div className="practice-choices">{item.choices.map(choice => <button key={choice} onClick={() => check(choice)}>{choice}</button>)}</div> : <>
            {id === 'word-builder' && <>
              <output className="practice-word-slots" aria-live="polite" aria-label={`Your word: ${response || 'empty'}`}>{Array.from({length: item.answer.length}, (_, index) => <span key={index}>{response[index] || '·'}</span>)}</output>
              <div className="practice-letters">{item.letters.map(letter => <button key={letter} disabled={response.length >= item.answer.length} onClick={() => setResponse(word => word + letter)}>{letter}</button>)}</div>
              <button disabled={!response} onClick={() => setResponse(word => word.slice(0, -1))}>Remove last letter</button>
            </>}
            <button className="practice-primary" disabled={id === 'word-builder' && response.length !== item.answer.length} onClick={() => check(response)}>Check my {id === 'word-builder' ? 'word' : 'counters'}</button>
          </>}
          {state.attempts > 0 && <p role="status" className="practice-feedback">Good try. {id === 'reading-practice' ? 'Look for a clue in the story and try again.' : id === 'word-builder' ? 'Hear the word slowly. Check the order of your letters.' : 'Count the spaces still empty, then check again.'}</p>}
          <button className="practice-model" onClick={() => dispatch({ type: 'HELP' })}>Show me a model</button>
          {state.helped && <aside className="practice-home" aria-label="Worked model"><h3>Let's look together</h3><p>{explanation}</p>{id === 'word-builder' && <p className="practice-word">{item.answer.split('').join(' · ')}</p>}</aside>}
        </>}
      </>}
    </section>
  </main>
}
