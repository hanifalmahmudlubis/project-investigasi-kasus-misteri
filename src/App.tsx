import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { findCase } from '../shared/cases/index.ts'
import { Briefing } from './components/Briefing.tsx'
import { Desk } from './components/Desk.tsx'
import { Play } from './components/Play.tsx'
import { useAiStatus, useHash } from './store.ts'

let firstView = true

/** Setiap layar baru dimulai dari atas, dengan fokus di judulnya. */
function Arrive() {
  useEffect(() => {
    if (firstView) return void (firstView = false)
    scrollTo(0, 0)
    const h1 = document.querySelector('h1')
    if (h1) h1.tabIndex = -1
    h1?.focus({ preventScroll: true })
  }, [])
  return null
}

export function App() {
  const [id = '', page] = useHash().split('/')
  const ai = useAiStatus()
  const c = findCase(id)
  const view = !c ? 'meja' : page === 'selidik' ? `selidik-${id}` : `laporan-${id}`

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={view} className="view" exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
        <Arrive />
        {!c ? <Desk ai={ai} /> : page === 'selidik' ? <Play c={c} ai={ai} /> : <Briefing c={c} />}
      </motion.div>
    </AnimatePresence>
  )
}
