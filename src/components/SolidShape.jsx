import { useId } from 'react'

const CLUES = {
  Cube: 'A solid with six equal square faces.',
  Sphere: 'A round solid with a curved surface and no flat faces.',
  Cylinder: 'A solid with two flat circular ends joined by a curved side.',
  Cone: 'A solid with a circular base and a curved side meeting at one point.',
  Cuboid: 'A box-shaped solid with rectangular faces, longer in one direction.',
  Pyramid: 'A solid with a square base and four triangular faces meeting at one point.',
}

// Draw the solids themselves; everyday objects stay in the separate examples.
export default function SolidShape({ name, colour, identify = false, decorative = false, className = '' }) {
  const gradient = useId()
  let solid
  switch (name) {
    case 'Cube':
      solid = <>
        <path d="M40 62 70 34H140V104L110 132H40Z" />
        <path d="M40 62 70 34H140L110 62Z" fill="white" fillOpacity=".35" />
        <path d="M110 62 140 34V104L110 132Z" fill="black" fillOpacity=".2" />
        <path d="M40 62H110V132M110 62 140 34" fill="none" />
      </>
      break
    case 'Cuboid':
      solid = <>
        <path d="M25 76 55 48H155V102L125 130H25Z" />
        <path d="M25 76 55 48H155L125 76Z" fill="white" fillOpacity=".35" />
        <path d="M125 76 155 48V102L125 130Z" fill="black" fillOpacity=".2" />
        <path d="M25 76H125V130M125 76 155 48" fill="none" />
      </>
      break
    case 'Sphere':
      solid = <>
        <defs><radialGradient id={gradient} cx="30%" cy="25%" r="80%"><stop stopColor="white" stopOpacity=".8" /><stop offset=".45" stopColor={colour} /><stop offset="1" stopColor="#203c44" /></radialGradient></defs>
        <circle cx="90" cy="88" r="53" fill={`url(#${gradient})`} />
      </>
      break
    case 'Cylinder':
      solid = <>
        <path d="M42 50V122A48 17 0 0 0 138 122V50Z" />
        <path d="M110 58V137A48 17 0 0 0 138 122V50Z" fill="black" fillOpacity=".15" stroke="none" />
        <ellipse cx="90" cy="50" rx="48" ry="17" />
        <ellipse cx="90" cy="50" rx="48" ry="17" fill="white" fillOpacity=".4" />
      </>
      break
    case 'Cone':
      solid = <>
        <path d="M42 122 90 28 138 122A48 17 0 0 1 42 122Z" />
        <path d="M90 28 138 122A48 17 0 0 1 90 139Z" fill="black" fillOpacity=".16" stroke="none" />
        <path d="M42 122A48 17 0 0 1 138 122" fill="none" strokeDasharray="5 5" strokeOpacity=".55" />
      </>
      break
    case 'Pyramid':
      solid = <>
        <path d="M90 26 28 108 90 140 152 108Z" />
        <path d="M90 26V140L152 108Z" fill="black" fillOpacity=".2" />
        <path d="M28 108 90 84 152 108" fill="none" strokeDasharray="5 5" strokeOpacity=".45" />
      </>
      break
    default: return null
  }
  return <svg viewBox="0 0 180 170" className={className} role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : identify ? CLUES[name] : name} focusable="false" data-solid-shape={name}>
    <ellipse cx="90" cy="153" rx="58" ry="7" fill="#203c44" opacity=".12" />
    <g fill={colour} stroke="#203c44" strokeWidth="2.5" strokeLinejoin="round">{solid}</g>
  </svg>
}
