import test from 'node:test'
import assert from 'node:assert/strict'
import { ARCADE_MATHS, SPELLING_WORDS, freshMathsPairs, balloonVariants } from '../src/utils/legacyPracticeContent.js'
import { pickFreshQuestions, recordLearning, questionFreshness } from '../src/utils/learningHistory.js'
import { createBloomQuiz, quizQuestionKey } from '../src/utils/bloomQuiz.js'

test('expanded arcade maths has exact answers, plausible distinct options and unambiguous matching boards',()=>{
  assert.equal(ARCADE_MATHS.length,484)
  assert.equal(new Set(ARCADE_MATHS.map(item=>item.q)).size,484)
  for(const item of ARCADE_MATHS){
    const [a,op,b]=item.q.split(' '),left=Number(a),right=Number(b)
    assert.equal(item.a,op==='x'?left*right:op==='/'?left/right:op==='+'?left+right:left-right)
    assert.equal(new Set([item.a,...item.wrong]).size,4)
    assert.ok(item.wrong.every(value=>Number.isInteger(value)&&value>=0))
  }
  let progress={}
  for(let seed=0;seed<8;seed++){
    const pairs=freshMathsPairs(progress.learningHistory,seed)
    assert.equal(pairs.length,6)
    assert.equal(new Set(pairs.map(item=>item[1])).size,6)
    assert.equal(questionFreshness(progress.learningHistory,'games-maths',pairs.map(item=>item[0])),'New challenge')
    for(const [q]of pairs)progress=recordLearning(progress,'games-maths',q,undefined,seed+1)
  }
})
test('word builder exhausts 36 words before labelled review; shuffled letters are not new content',()=>{
  let progress={}
  for(let session=0;session<9;session++){
    const words=pickFreshQuestions(SPELLING_WORDS,{history:progress.learningHistory,moduleId:'games-spelling',size:4,seed:session})
    assert.equal(questionFreshness(progress.learningHistory,'games-spelling',words),'New challenge')
    for(const word of words)progress=recordLearning(progress,'games-spelling',word,undefined,session+1)
  }
  assert.equal(questionFreshness(progress.learningHistory,'games-spelling',SPELLING_WORDS),'Practice what you know')
})
test('balloon letters and numbers vary the target without creating false correct answers',()=>{
  const waves=balloonVariants(['letters-a','numbers-five'].map(id=>({id,balloons:Array.from({length:8},(_,i)=>({id:String(i),correct:[0,2,7].includes(i)}))})))
  assert.equal(waves.length,36)
  for(const wave of waves){
    const correct=wave.balloons.filter(item=>item.correct).map(item=>item.text)
    assert.equal(new Set(correct).size,1)
    assert.ok(wave.balloons.filter(item=>!item.correct).every(item=>item.text!==correct[0]))
  }
})
for(const age of ['toddler','early','junior'])test(`${age} quiz remembers actual content rather than round indices and avoids seen eligible questions`,()=>{
  const first=createBloomQuiz(age,{seed:'return'})
  let progress={}
  for(const question of first)progress=recordLearning(progress,`quiz-${age}`,quizQuestionKey(question),undefined,100)
  const next=createBloomQuiz(age,{seed:'return',history:progress.learningHistory})
  const seen=new Set(first.map(quizQuestionKey))
  assert.ok(next.every(question=>!seen.has(quizQuestionKey(question))))
  assert.equal(new Set(next.map(quizQuestionKey)).size,next.length)
  assert.equal(quizQuestionKey({...first[0],id:'different-index',options:[...first[0].options].reverse()}),quizQuestionKey(first[0]))
})
