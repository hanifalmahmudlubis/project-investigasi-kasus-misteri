import { motion } from 'motion/react'
import { cases } from '../../shared/cases/index.ts'
import type { Case } from '../../shared/types.ts'
import { duration, loadGame, loadResult } from '../store.ts'
import { Portrait } from './Portrait.tsx'
import { Stamp } from './Stamp.tsx'

const TILT = [-2.5, 1.2, -1]

function Folder({ c, index }: { c: Case; index: number }) {
  const save = loadGame(c)
  const result = save?.verdict ?? loadResult(c)
  const running = save && !save.verdict && save.used > 0
  const status = running ? `Berjalan, sisa ${duration(c.minutes - save.used)}` : result ? `Nilai terakhir ${result.total}` : 'Belum dibuka'
  return (
    <motion.li
      initial={{ opacity: 0, y: -90, rotate: TILT[index % 3]! * 4 }}
      animate={{ opacity: 1, y: 0, rotate: TILT[index % 3] }}
      transition={{ type: 'spring', stiffness: 210, damping: 19, delay: 0.1 + index * 0.09 }}
      whileHover={{ rotate: 0, y: -8 }}
    >
      <a className="folder" data-color={c.color} href={`#/${c.id}`}>
        <span className="folder-paper" aria-hidden="true" />
        <span className="folder-cover">
          <strong className="folder-title">{c.title}</strong>
          <span className="folder-tagline">{c.tagline}</span>
          <span className="clipped" aria-hidden="true">{c.suspects.map((s) => <Portrait key={s.id} suspect={s} />)}</span>
          <span className="form-line"><span>Tempat</span><span>{c.place}</span></span>
          <span className="form-line"><span>Tingkat</span><span>{c.difficulty}</span></span>
          <span className="form-line"><span>Keadaan</span><span>{status}</span></span>
          {result && !running && <Stamp rank={result.rank} small />}
        </span>
      </a>
    </motion.li>
  )
}

export function Desk({ ai }: { ai: boolean }) {
  return (
    <main
      className="desk"
      onPointerMove={(e) => {
        e.currentTarget.style.setProperty('--lx', `${e.clientX}px`)
        e.currentTarget.style.setProperty('--ly', `${e.clientY}px`)
      }}
    >
      <header className="desk-head">
        <h1>AI Detective</h1>
        <p>Tiga berkas menunggu di mejamu. Periksa lokasinya, tanyai orangnya, dan temukan ucapan yang tidak cocok dengan bukti.</p>
      </header>
      <ul className="folders">
        {cases.map((c, i) => (
          <Folder key={c.id} c={c} index={i} />
        ))}
      </ul>
      <p className="desk-foot">
        {ai
          ? 'Mode AI aktif. Pertanyaan yang kamu ketik dikirim ke Claude dan tersangka menjawab dengan kata-katanya sendiri.'
          : 'Mode naskah. Semua kasus bisa dimainkan utuh. Untuk interogasi dengan AI, pasang kunci API di server.'}
      </p>
    </main>
  )
}
