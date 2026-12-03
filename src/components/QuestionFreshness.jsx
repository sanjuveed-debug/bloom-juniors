import { useRef } from 'react'
import { questionFreshness } from '../utils/learningHistory.js'

export default function QuestionFreshness({ moduleId, ids, progress }) {
  const history=useRef(progress?.learningHistory||{})
  return <p data-testid="question-freshness" className="my-2 rounded-xl bg-white/90 px-3 py-2 text-center font-round text-xs font-black text-[#285541]">{questionFreshness(history.current,moduleId,ids)}</p>
}
