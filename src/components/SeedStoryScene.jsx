// Original story illustration. Three still scenes show sequence, not growth speed.
export default function SeedStoryScene({ stage = 0 }) {
  const labels = ['A seed in a pot by the window', 'A little water for the dry soil', 'Days later, a green shoot']
  return <figure className="seed-story-scene">
    <svg viewBox="0 0 360 200" role="img" aria-label={labels[stage]}>
      <rect width="360" height="200" rx="22" fill="#e5efdc"/>
      <rect x="40" y="20" width="280" height="128" rx="12" fill="#fcfaf1"/>
      <rect x="50" y="30" width="260" height="102" rx="5" fill="#c8e7f1"/>
      <circle cx="274" cy="58" r="21" fill="#f1c35d"/>
      <path d="M180 25V135M45 83H315" stroke="#fcfaf1" strokeWidth="9"/>
      <path d="M20 170H340" stroke="#a98762" strokeWidth="15" strokeLinecap="round"/>
      <path d="M121 115H237L221 165H137Z" fill="#bc6948"/>
      <rect x="114" y="104" width="130" height="21" rx="7" fill="#d68860"/>
      <ellipse cx="179" cy="106" rx="51" ry="7" fill="#5d4939"/>
      {stage === 0 && <ellipse cx="179" cy="105" rx="9" ry="5" fill="#f1d7a0"/>}
      {stage === 1 && <><path d="M74 67L110 90L134 71L97 50Z" fill="#6d9fa8"/><path d="M110 90L151 81" stroke="#6d9fa8" strokeWidth="11"/><path d="M154 87L167 97M163 82L179 95" stroke="#3689a4" strokeWidth="4" strokeLinecap="round"/></>}
      {stage === 2 && <><path d="M180 106V71" stroke="#427449" strokeWidth="6" strokeLinecap="round"/><path d="M179 87Q142 89 146 63Q177 58 179 87M183 77Q182 48 217 50Q217 76 183 77" fill="#679b51"/></>}
    </svg><figcaption>{labels[stage]}</figcaption>
  </figure>
}
