import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { COST, isLocked, type GameState } from '../../shared/engine.ts'
import type { Case, Spot } from '../../shared/types.ts'
import { Icon } from './Icon.tsx'

interface Props {
  c: Case
  state: GameState
  locId: string
  setLocId: (id: string) => void
  onExamine: (spot: Spot) => boolean
}

export function Scene({ c, state, locId, setLocId, onExamine }: Props) {
  const [openId, setOpenId] = useState<string | null>(null)
  const loc = c.locations.find((l) => l.id === locId)!
  const open = loc.spots.find((s) => s.id === openId)

  const press = (s: Spot) => {
    if (onExamine(s)) setOpenId(s.id)
  }
  const stateOf = (s: Spot) => (state.examined.includes(s.id) ? 'selesai' : isLocked(state, s) ? 'terkunci' : 'baru')

  return (
    <div className="scene">
      <div className="chips" role="group" aria-label="Pilih lokasi">
        {c.locations.map((l) => (
          <button key={l.id} aria-pressed={l.id === locId} onClick={() => { setLocId(l.id); setOpenId(null) }}>
            {l.id === locId && <motion.span layoutId="chip" className="chip-bg" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span>{l.name}</span>
          </button>
        ))}
      </div>
      <p className="lede">{loc.description}</p>

      <div className="site">
        <motion.div key={loc.id} className="plan" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
          <svg viewBox="0 0 100 60" aria-hidden="true">
            <motion.rect className="wall" x="2" y="2" width="96" height="56" rx="1" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }} />
            {loc.plan.map((p, i) => (
              <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 + i * 0.05 }}>
                <rect className="furniture" x={p.x} y={p.y} width={p.w} height={p.h} rx={p.round ? Math.min(p.w, p.h) / 2 : 1} />
                <text x={p.x + p.w / 2} y={p.y + p.h + 3.2 > 57 ? p.y - 1.2 : p.y + p.h + 3.2}>{p.label}</text>
              </motion.g>
            ))}
          </svg>
          {loc.spots.map((s, i) => (
            <motion.button
              key={s.id}
              className="marker"
              data-state={stateOf(s)}
              data-open={s.id === openId}
              style={{ left: `${s.x}%`, top: `${(s.y / 60) * 100}%` }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.2 + i * 0.07 }}
              onClick={() => press(s)}
              aria-label={`${s.label}, ${stateOf(s) === 'selesai' ? 'sudah diperiksa' : stateOf(s) === 'terkunci' ? 'belum bisa diperiksa' : 'periksa'}`}
            >
              <span>{stateOf(s) === 'selesai' ? <Icon name="centang" /> : i + 1}</span>
            </motion.button>
          ))}
        </motion.div>
        <div className="site-side">
          <ol className="spot-list">
            {loc.spots.map((s, i) => (
              <li key={s.id}>
                <button onClick={() => press(s)} data-open={s.id === openId}>
                  <span className="num">{i + 1}</span>
                  <span>{s.label}</span>
                  <span className="cost">
                    {stateOf(s) === 'selesai' ? 'Sudah diperiksa' : stateOf(s) === 'terkunci' ? 'Belum jelas' : `${COST.examine} menit`}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div aria-live="polite">
            <AnimatePresence mode="wait">
              {open && (
                <motion.p key={open.id + stateOf(open)} className="narration" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                  {isLocked(state, open) ? open.lockedText : open.text}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
