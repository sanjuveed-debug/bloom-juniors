// SVG pictures do not depend on a device's emoji font or an image download.
export const BLEND_PICTURES = {
  sun: <><circle cx="50" cy="50" r="22" fill="#fbbf24"/><path d="M50 8V20M50 80V92M8 50H20M80 50H92M20 20L29 29M71 71L80 80M20 80L29 71M71 29L80 20"/></>,
  cat: <><path d="M23 45L20 15L42 30H60L81 15L77 47" fill="#edb36a"/><ellipse cx="50" cy="56" rx="32" ry="29" fill="#edb36a"/><path d="M39 58L50 67L61 58M15 58L35 62M65 62L86 58"/><circle cx="37" cy="48" r="3"/><circle cx="64" cy="48" r="3"/></>,
  dog: <><ellipse cx="50" cy="53" rx="28" ry="32" fill="#d9a16b"/><ellipse cx="22" cy="45" rx="12" ry="26" fill="#885332"/><ellipse cx="78" cy="45" rx="12" ry="26" fill="#885332"/><circle cx="40" cy="48" r="3"/><circle cx="61" cy="48" r="3"/><ellipse cx="50" cy="65" rx="8" ry="5" fill="#273d48"/><path d="M50 70V80"/></>,
  pig: <><path d="M25 37L22 16L43 27M58 27L79 16L76 39" fill="#f4a3b3"/><circle cx="50" cy="53" r="32" fill="#f4a3b3"/><ellipse cx="50" cy="63" rx="18" ry="12" fill="#ec718d"/><circle cx="43" cy="64" r="2"/><circle cx="57" cy="64" r="2"/><circle cx="37" cy="44" r="3"/><circle cx="63" cy="44" r="3"/></>,
  hat: <><path d="M28 65L33 20H67L72 65" fill="#7554b4"/><ellipse cx="50" cy="70" rx="39" ry="12" fill="#7554b4"/><path d="M30 55H70" stroke="#f9c74f" strokeWidth="10"/></>,
  cup: <><path d="M27 25H73L65 85H35Z" fill="#e88071"/><path d="M28 37H72M52 25L61 8"/><ellipse cx="50" cy="25" rx="23" ry="6" fill="#fff8dc"/></>,
  bed: <><rect x="12" y="42" width="76" height="34" rx="6" fill="#77a9d6"/><rect x="17" y="39" width="24" height="17" rx="5" fill="#fff8dc"/><path d="M12 25V87M88 47V87M12 74H88"/></>,
  bus: <><rect x="10" y="24" width="80" height="51" rx="8" fill="#f4c84c"/><path d="M18 35H79V52H18Z" fill="#d9eff5"/><path d="M37 35V52M57 35V52M78 54V73"/><circle cx="28" cy="77" r="10" fill="#364754"/><circle cx="73" cy="77" r="10" fill="#364754"/></>,
  fox: <><path d="M19 48L15 10L43 28H59L85 10L81 48L51 88Z" fill="#e58135"/><path d="M21 49L50 66L79 49L51 88Z" fill="#fff8dc"/><circle cx="35" cy="45" r="3"/><circle cx="66" cy="45" r="3"/><circle cx="50" cy="66" r="5" fill="#273d48"/></>,
  map: <><path d="M10 23L36 15L63 24L90 15V78L64 87L36 78L10 86Z" fill="#f7e8b5"/><path d="M36 16V78M64 25V85" stroke="#a8b68d"/><path d="M20 64Q52 27 78 59" stroke="#dd775e" strokeDasharray="5 6"/><path d="M72 53L83 65M83 53L72 65"/></>,
  leg: <><path d="M40 10H67L59 61L79 75Q87 87 70 89H33Q24 86 30 72L37 56Z" fill="#e7b58d"/><path d="M37 56L59 61"/></>,
  web: <><path d="M50 8V92M8 50H92M18 18L82 82M18 82L82 18M50 22L70 30L78 50L70 70L50 78L30 70L22 50L30 30ZM50 37L59 41L63 50L59 59L50 63L41 59L37 50L41 41Z" fill="none" stroke="#718ca7"/></>,
  van: <><path d="M10 35H60L82 48H91V76H10Z" fill="#5c9cce"/><path d="M61 38L77 49H59V38Z" fill="#d9eff5"/><rect x="20" y="45" width="25" height="16" rx="3" fill="#d9eff5"/><circle cx="28" cy="77" r="10" fill="#364754"/><circle cx="73" cy="77" r="10" fill="#364754"/></>,
  ten: <><rect x="10" y="15" width="80" height="70" rx="12" fill="#f5c755"/><text x="50" y="67" textAnchor="middle" stroke="none" fill="#263c48" fontFamily="sans-serif" fontWeight="bold" fontSize="48">10</text></>,
  mug: <><path d="M67 32H77Q96 34 86 56L69 61" fill="none"/><path d="M20 26H70V72Q45 92 20 72Z" fill="#79b1ac"/><path d="M34 9V17M49 7V16"/></>,
  pen: <><path d="M21 79L29 57L70 15L85 30L43 72Z" fill="#668ad3"/><path d="M21 79L43 72L29 57Z" fill="#f2d7b1"/><path d="M63 23L77 37M73 12L88 27"/></>,
  bug: <><ellipse cx="50" cy="55" rx="25" ry="31" fill="#ed6b5c"/><circle cx="50" cy="24" r="13" fill="#364754"/><path d="M50 30V85M24 43L12 35M24 62L10 66M76 43L89 35M76 62L90 66"/><circle cx="38" cy="47" r="5"/><circle cx="63" cy="61" r="5"/></>,
  nut: <><path d="M32 15Q48 7 56 27Q80 35 73 59Q66 74 51 71Q34 92 20 72Q8 55 29 41Q20 27 32 15Z" fill="#c99963"/><path d="M29 41Q43 43 51 71M34 26L44 36M31 62L41 65M55 44L63 52" stroke="#95653d"/></>,
  pan: <><ellipse cx="39" cy="57" rx="29" ry="22" fill="#657b88"/><ellipse cx="39" cy="53" rx="24" ry="16" fill="#ccd9dc"/><path d="M65 55L93 30" strokeWidth="10"/></>,
  jet: <><path d="M47 8L57 38L89 57L87 67L57 56L57 77L68 86L64 92L49 85L34 92L30 86L41 77L41 56L11 67L9 57L41 38Z" fill="#accbdc"/></>,
  ship: <><path d="M9 58H91L77 84H27Z" fill="#da7565"/><path d="M27 58V36H73V58M40 36V20H58V36" fill="#f7f0d4"/><path d="M10 91Q22 81 34 91T58 91T82 91" stroke="#5fafd1"/></>,
  fish: <><path d="M67 49L91 25V77L67 56" fill="#edb442"/><ellipse cx="40" cy="52" rx="30" ry="23" fill="#f3bb4b"/><circle cx="26" cy="48" r="4"/><path d="M37 32L50 18L59 37M38 60Q51 45 57 62" fill="#e8913e"/></>,
  moon: <path d="M67 10A40 40 0 1 0 88 70A39 39 0 0 1 67 10Z" fill="#edca65"/>,
  rain: <><path d="M22 49Q5 22 29 25Q40 1 60 20Q86 15 87 40Q91 54 68 54H27Z" fill="#a5b9cd"/><path d="M28 65L21 82M50 65L43 86M73 65L66 82" stroke="#4583c0" strokeWidth="6"/></>,
  boat: <><path d="M10 64H90L75 83H26Z" fill="#cc8155"/><path d="M48 12V63M45 18L14 56H45ZM53 25L78 55H53Z" fill="#f4c855"/><path d="M9 92Q22 82 35 92T61 92T87 92" stroke="#59a8cb"/></>,
  sheep: <><path d="M27 32Q10 14 14 45Q0 66 24 72Q29 91 48 78Q68 93 75 72Q96 67 83 46Q88 24 65 28Q48 7 38 28Z" fill="#f5efe0"/><ellipse cx="60" cy="52" rx="16" ry="21" fill="#7f8a88"/><path d="M28 75V91M66 76V91"/><circle cx="57" cy="48" r="2"/><circle cx="67" cy="48" r="2"/></>,
  chip: <><path d="M23 42L18 12L31 9L40 43M42 40L44 7H57L56 44M59 43L69 13L82 17L72 48" fill="#f5cd56"/><path d="M16 40L25 89H73L83 40Z" fill="#dc6d56"/><path d="M33 59H64" stroke="#f8deb0" strokeWidth="7"/></>,
  star: <path d="M50 8L63 35L93 39L71 61L76 92L50 77L23 92L29 61L7 39L37 35Z" fill="#edc347"/>,
  coin: <><circle cx="50" cy="50" r="37" fill="#edc347"/><circle cx="50" cy="50" r="27" fill="none" stroke="#c69337"/><path d="M51 31V69M40 34H57Q70 43 52 50Q30 57 45 66H61" fill="none" stroke="#9a692c"/></>,
  tree: <><path d="M44 48H58V91H44Z" fill="#ad7952"/><path d="M48 12Q23 5 23 29Q3 30 13 54Q25 73 47 62Q72 77 85 53Q98 29 74 26Q70 3 48 12Z" fill="#7fb572"/></>,
  feet: <><path d="M25 26Q10 29 14 50L20 77Q31 91 40 74L40 46Q40 26 25 26ZM73 26Q88 29 84 50L78 77Q67 91 58 74L58 46Q58 26 73 26Z" fill="#e7b58d"/><circle cx="24" cy="15" r="7" fill="#e7b58d"/><circle cx="74" cy="15" r="7" fill="#e7b58d"/></>,
  shark: <><path d="M10 60Q35 24 68 46L90 27L85 56L94 78L67 65Q30 83 10 60Z" fill="#83aabf"/><path d="M37 39L48 15L56 43M17 64L38 65L31 73" fill="#f9f5e7"/><circle cx="24" cy="55" r="3"/></>,
}

export default function BlendPicture({ word }) {
  return <svg data-testid="blend-picture" viewBox="0 0 100 100" width="80" height="80" aria-hidden="true" focusable="false" style={{display:'block',width:'min(80px,100%)',height:80,flexShrink:0}} fill="none" stroke="#344955" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{BLEND_PICTURES[word]}</svg>
}
