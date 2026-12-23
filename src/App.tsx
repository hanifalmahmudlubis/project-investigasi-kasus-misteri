import { AnimatePresence, motion } from 'motion/react'
import { findCase } from '../shared/cases/index.ts'
import { Briefing } from './components/Briefing.tsx'
import { Desk } from './components/Desk.tsx'
import { Play } from './components/Play.tsx'
import { useAiStatus, useHash } from './store.ts'

export function App() {
  const [id = '', page] = useHash().split('/')
  const ai = useAiStatus()
  const c = findCase(id)
  const view = !c ? 'meja' : page === 'selidik' ? `selidik-${id}` : `laporan-${id}`

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={view} className="view" exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
        {!c ? <Desk ai={ai} /> : page === 'selidik' ? <Play c={c} ai={ai} /> : <Briefing c={c} />}
      </motion.div>
    </AnimatePresence>
  )
}
