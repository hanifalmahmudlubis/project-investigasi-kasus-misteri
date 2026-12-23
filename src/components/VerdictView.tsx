import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { Verdict } from '../../shared/engine.ts'
import type { Case } from '../../shared/types.ts'
import { Stamp } from './Stamp.tsx'

const OPENING = {
  'P-21': 'Jaksa menyatakan berkasmu lengkap. Perkara ini siap disidangkan.',
  'P-19': 'Orangnya benar, tetapi jaksa mengembalikan berkas karena uraiannya belum kuat.',
  SP3: 'Tuduhanmu tidak bertahan. Penyidikan dihentikan dan pelakunya masih bebas.',
}

export function VerdictView({ c, verdict, onRestart }: { c: Case; verdict: Verdict; onRestart: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])
  const story = <div className="prose">{c.solution.epilogue.map((p) => <p key={p}>{p}</p>)}</div>
  return (
    <motion.article className="sheet verdict" animate={{ x: [0, 0, -5, 4, -2, 0] }} transition={{ delay: 0.62, duration: 0.35 }}>
      <Stamp rank={verdict.rank} />
      <h1 ref={heading} tabIndex={-1}>{OPENING[verdict.rank]}</h1>
      <p className="total"><b>{verdict.total}</b> dari 100</p>
      <dl className="score">
        {verdict.parts.map((p, i) => (
          <div key={p.label}>
            <dt>{p.label}</dt>
            <dd>
              <span className="bar"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: p.got / p.max }} transition={{ delay: 0.9 + i * 0.1, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }} /></span>
              {p.got} / {p.max}
            </dd>
          </div>
        ))}
      </dl>
      {verdict.rank === 'SP3' ? (
        <details>
          <summary>Buka rekonstruksi kejadian (membuka jawaban)</summary>
          {story}
        </details>
      ) : (
        <>
          <h2>Rekonstruksi kejadian</h2>
          {story}
        </>
      )}
      <div className="actions">
        <a className="primary" href="#/">Kembali ke meja</a>
        <button className="quiet" onClick={onRestart}>Selidiki lagi dari awal</button>
      </div>
    </motion.article>
  )
}
