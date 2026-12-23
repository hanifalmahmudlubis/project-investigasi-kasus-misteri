import { motion } from 'motion/react'
import { findClue, type GameState } from '../../shared/engine.ts'
import type { Case, ClueKind } from '../../shared/types.ts'

export const KIND: Record<ClueKind, string> = { fisik: 'Barang bukti', dokumen: 'Dokumen', forensik: 'Forensik', kesaksian: 'Kesaksian' }

export function Notebook({ c, state }: { c: Case; state: GameState }) {
  const clues = state.clues.map((id) => findClue(c, id)!).reverse()
  return (
    <section className="notebook" aria-label="Buku catatan">
      <h2>Buku catatan <span className="count">{clues.length} dari {c.clues.length}</span></h2>
      {clues.length === 0 && <p className="empty">Masih kosong. Periksa satu penanda di denah untuk mencatat petunjuk pertama.</p>}
      <ul>
        {clues.map((x) => (
          <motion.li key={x.id} layout className="note" data-kind={x.kind} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
            <h3>{x.name}</h3>
            <p>{x.text}</p>
            <span className="kind">{KIND[x.kind]}</span>
          </motion.li>
        ))}
      </ul>
      {state.hints.length > 0 && (
        <>
          <h2>Pesan asisten</h2>
          <ul>{state.hints.map((h, i) => <li key={i} className="note hint-note"><p>{h}</p></li>)}</ul>
        </>
      )}
    </section>
  )
}
