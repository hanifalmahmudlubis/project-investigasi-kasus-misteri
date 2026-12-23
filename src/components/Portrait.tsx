import { motion } from 'motion/react'
import type { Emotion, Suspect } from '../../shared/types.ts'

const SKIN = { terang: ['#F0C9A4', '#DDAF86'], sawo: ['#CF9A6B', '#B78052'], gelap: ['#9A6A45', '#825534'] } as const

/** Alis kiri, alis kanan, mulut. */
const FACE: Record<Emotion, [string, string, string]> = {
  tenang: ['M32 50q5-3 10 0', 'M48 50q5-3 10 0', 'M39 76q6 3 12 0'],
  gugup: ['M32 51q5-5 10-4', 'M48 47q5-1 10 4', 'M39 77q3-3 6 0t6 0'],
  marah: ['M32 47q5 1 10 5', 'M48 52q5-4 10-5', 'M39 78q6-4 12 0'],
  sedih: ['M32 52q5-4 10-5', 'M48 47q5 1 10 5', 'M39 79q6-5 12 0'],
  kaget: ['M32 45q5-4 10 0', 'M48 45q5-4 10 0', 'M42 76q3-5 6 0q-3 5-6 0'],
}

function HairBack({ kind, color }: { kind: string; color: string }) {
  if (kind === 'panjang') return <path d="M22 54q0-34 23-34t23 34v40H22z" fill={color} />
  if (kind === 'bob') return <path d="M22 54q0-32 23-32t23 32v22q-6 5-10 2H32q-4 3-10-2z" fill={color} />
  if (kind === 'sanggul') return <circle cx="45" cy="19" r="10" fill={color} />
  if (kind === 'hijab') return <path d="M19 58q-2-40 26-40t26 40q0 20 8 42H11q8-22 8-42z" fill={color} />
  return null
}

function HairFront({ kind, color }: { kind: string; color: string }) {
  switch (kind) {
    case 'pendek':
      return <path d="M25 52q-3-28 20-28t20 28q-3-12-9-15-12 4-23 0-6 4-8 15z" fill={color} />
    case 'belah':
      return <path d="M25 52q-4-29 20-29 24 0 21 29-3-11-8-15-12 1-22-5-6 8-11 20z" fill={color} />
    case 'ikal':
      return (
        <g fill={color}>
          {[[27, 42], [30, 32], [38, 26], [47, 25], [56, 29], [62, 37], [64, 45]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="7" />
          ))}
        </g>
      )
    case 'bob':
    case 'panjang':
      return <path d="M25 56q-3-32 20-32t20 32q-3-14-8-18-14 5-22 0-7 5-10 18z" fill={color} />
    case 'sanggul':
      return <path d="M25 50q-1-26 20-26t20 26q-5-14-20-15-15 1-20 15z" fill={color} />
    case 'peci':
      return <path d="M26 41l3-21q16-5 32 0l3 21q-19-6-38 0z" fill={color} />
    case 'hijab':
      return (
        <path
          fillRule="evenodd"
          d="M19 58q-2-40 26-40t26 40q0 22 3 34H16q3-12 3-34zM45 31c-14 0-19 12-18 26 1 16 9 29 18 29s17-13 18-29c1-14-4-26-18-26z"
          fill={color}
        />
      )
    default:
      return null
  }
}

/** Pas foto. Latar merah untuk tahun lahir ganjil, biru untuk genap, seperti foto dokumen di Indonesia. */
export function Portrait({ suspect, emotion = 'tenang', shake }: { suspect: Suspect; emotion?: Emotion; shake?: number }) {
  const p = suspect.portrait
  const [skin, shade] = SKIN[p.skin]
  const odd = (2026 - suspect.age) % 2 === 1
  const [left, right, mouth] = FACE[emotion]
  return (
    <motion.svg
      key={shake}
      className="portrait"
      viewBox="0 0 90 120"
      role="img"
      aria-label={`Pas foto ${suspect.name}, raut ${emotion}`}
      animate={shake ? { x: [0, -5, 5, -3, 3, 0] } : undefined}
      transition={{ duration: 0.4 }}
    >
      <rect width="90" height="120" fill={odd ? '#C8322D' : '#2A62B0'} />
      <HairBack kind={p.hair} color={p.hairColor} />
      <path d="M8 120q2-24 26-28h22q24 4 26 28z" fill={p.shirt} />
      <path d="M36 80h18v14q-9 9-18 0z" fill={shade} />
      <path d="M34 92l11 11 11-11 5 3-12 17h-8L29 95z" fill="#fff" opacity=".88" />
      {p.hair !== 'hijab' && (
        <g fill={shade}>
          <circle cx="25" cy="58" r="4.5" />
          <circle cx="65" cy="58" r="4.5" />
        </g>
      )}
      <path d="M45 28c-15 0-20 13-19 27 1 17 9 31 19 31s18-14 19-31c1-14-4-27-19-27z" fill={skin} />
      {p.beard && <path d="M27 62q2 25 18 26 16-1 18-26-4 9-9 9-9-4-18 0-5 0-9-9z" fill={p.hairColor} opacity=".85" />}
      <HairFront kind={p.hair} color={p.hairColor} />
      <g fill="#1b1716">
        <circle cx="37" cy="57" r={emotion === 'kaget' ? 2.9 : 2.2} />
        <circle cx="53" cy="57" r={emotion === 'kaget' ? 2.9 : 2.2} />
      </g>
      <path d="M45 58l-2 9h4" fill="none" stroke={shade} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      {p.mustache && <path d="M35 73q5-5 10-2 5-3 10 2-5 1-10 0-5 1-10 0z" fill={p.hairColor} />}
      <g fill="none" stroke="#1b1716" strokeWidth="2" strokeLinecap="round">
        <path d={left} style={{ d: `path("${left}")`, transition: 'd .3s' } as React.CSSProperties} />
        <path d={right} style={{ d: `path("${right}")`, transition: 'd .3s' } as React.CSSProperties} />
        <path d={mouth} stroke="#6e2f2a" />
      </g>
      {p.glasses && (
        <g fill="rgba(255,255,255,.18)" stroke="#2a2a2e" strokeWidth="1.6">
          <rect x="29" y="51" width="14" height="12" rx="5" />
          <rect x="47" y="51" width="14" height="12" rx="5" />
          <path d="M43 56h4" />
        </g>
      )}
    </motion.svg>
  )
}
