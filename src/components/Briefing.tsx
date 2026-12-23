import { motion } from 'motion/react'
import { useState } from 'react'
import type { Case } from '../../shared/types.ts'
import { clearGame, duration, go, loadGame } from '../store.ts'
import { Icon } from './Icon.tsx'

export function Briefing({ c }: { c: Case }) {
  const [save] = useState(() => loadGame(c))
  const [sure, setSure] = useState(false)
  const started = Boolean(save && (save.used > 0 || save.verdict || Object.keys(save.chats).length))

  return (
    <main className="briefing" data-color={c.color}>
      <a className="back" href="#/"><Icon name="kembali" /> Kembali ke meja</a>
      <div className="open-folder">
        <motion.article className="sheet report" initial={{ y: 26 }} animate={{ y: 0 }} transition={{ delay: 0.25, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}>
          <h1>{c.title}</h1>
          <dl className="facts">
            <div><dt>Korban</dt><dd>{c.victim}</dd></div>
            <div><dt>Tempat</dt><dd>{c.place}</dd></div>
            <div><dt>Waktu penyelidikan</dt><dd>{duration(c.minutes)}</dd></div>
          </dl>
          <div className="prose">{c.briefing.map((p) => <p key={p}>{p}</p>)}</div>
          <div className="actions">
            <button className="primary" onClick={() => go(`${c.id}/selidik`)}>
              {save?.verdict ? 'Lihat keputusan' : started ? 'Lanjutkan penyelidikan' : 'Mulai penyelidikan'}
            </button>
            {started && (
              <button
                className="quiet"
                onClick={() => {
                  if (!sure) return setSure(true)
                  clearGame(c)
                  go(`${c.id}/selidik`)
                }}
              >
                {sure ? 'Ya, hapus kemajuan dan ulang' : 'Ulang dari awal'}
              </button>
            )}
          </div>
        </motion.article>
        <motion.div
          className="cover"
          aria-hidden="true"
          initial={{ rotateY: 0, opacity: 1 }}
          animate={{ rotateY: -112, opacity: 0 }}
          transition={{ rotateY: { duration: 0.75, ease: [0.5, 0, 0.2, 1] }, opacity: { delay: 0.5, duration: 0.25 } }}
        >
          <span>{c.title}</span>
        </motion.div>
      </div>
    </main>
  )
}
