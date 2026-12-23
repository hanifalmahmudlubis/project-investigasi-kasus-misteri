import { motion } from 'motion/react'
import type { Rank } from '../../shared/engine.ts'

const MEANING: Record<Rank, string> = { 'P-21': 'Berkas lengkap', 'P-19': 'Berkas dikembalikan', SP3: 'Penyidikan dihentikan' }

export function Stamp({ rank, small }: { rank: Rank; small?: boolean }) {
  return (
    <motion.span
      className={small ? 'stamp stamp-small' : 'stamp'}
      initial={small ? false : { opacity: 0, scale: 2.8, rotate: -24 }}
      animate={{ opacity: 1, scale: 1, rotate: -9 }}
      transition={{ delay: 0.55, type: 'spring', stiffness: 520, damping: 24 }}
    >
      <b>{rank}</b>
      <span>{MEANING[rank]}</span>
    </motion.span>
  )
}
