import LearningCharacter from './YaagviCharacter.jsx'
import './star-catch.css'

const STARS = [[190, 115], [230, 64], [269, 108], [305, 44], [344, 82], [380, 40], [420, 94], [462, 52], [504, 104], [551, 74], [527, 148], [455, 146]]
const STAR = 'M0-11 3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z'

export default function StarCatchSky({ caught, reaction }) {
  return <div className="word-sky" role="group" aria-label={`Word sky: ${caught} of ${STARS.length} stars lit`}>
    <svg viewBox="0 0 600 190" aria-hidden="true">
      <path d="M0 166Q125 112 245 166T600 155V190H0Z" fill="#3c456f"/>
      <path d="M0 180Q195 145 365 180T600 166V190H0Z" fill="#57638c"/>
      <circle cx="558" cy="28" r="15" fill="#f7dfa1"/><circle cx="565" cy="22" r="14" fill="#252c4b"/>
      <polyline points={STARS.map(p => p.join(',')).join(' ')} fill="none" stroke="#c4c6e2" strokeOpacity=".18" strokeWidth="2"/>
      {STARS.slice(1).map(([x, y], i) => <path key={`line-${i}`} d={`M${STARS[i].join(' ')}L${x} ${y}`} className={i + 1 < caught ? 'word-sky-line is-lit' : 'word-sky-line'} />)}
      {STARS.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>
        <path d={STAR} data-caught-star={i < caught ? 'true' : 'false'} className={i < caught ? 'word-sky-star is-lit' : 'word-sky-star'} />
      </g>)}
    </svg>
    <div className="word-sky-friend"><LearningCharacter state={reaction?.state || 'idle'} reactionKey={reaction?.id} size="100%" autoIdle={1600}/></div>
    <span className="word-sky-title">YOUR WORD SKY</span>
  </div>
}
