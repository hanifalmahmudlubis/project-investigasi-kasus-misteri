import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { accuse, ask, COST, examine, hint, isLocked, newGame, show, timeLeft, type Outcome } from '../../shared/engine.ts'
import type { Case, Spot } from '../../shared/types.ts'
import { askAi, duration, useGame, useMedia } from '../store.ts'
import { CaseFile, emptyDraft, type Draft } from './CaseFile.tsx'
import { Icon, type IconName } from './Icon.tsx'
import { Interrogation, type Pending } from './Interrogation.tsx'
import { Modal } from './Modal.tsx'
import { Notebook } from './Notebook.tsx'
import { Scene } from './Scene.tsx'
import { VerdictView } from './VerdictView.tsx'

type Tab = 'lokasi' | 'tersangka' | 'berkas' | 'catatan'
const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'lokasi', label: 'Lokasi', icon: 'lokasi' },
  { id: 'tersangka', label: 'Tersangka', icon: 'orang' },
  { id: 'berkas', label: 'Berkas perkara', icon: 'berkas' },
  { id: 'catatan', label: 'Catatan', icon: 'catatan' },
]

interface Notice {
  key: number
  title: string
  text: string
  kind: 'petunjuk' | 'asisten' | 'info'
}

export function Play({ c, ai }: { c: Case; ai: boolean }) {
  const { state, act } = useGame(c)
  const [tab, setTab] = useState<Tab>('lokasi')
  // Disimpan di sini supaya pindah tab tidak menghapus pilihan dan ketikan pemain.
  const [locId, setLocId] = useState(c.locations[0]!.id)
  const [suspectId, setSuspectId] = useState(c.suspects[0]!.id)
  const [question, setQuestion] = useState('')
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [pending, setPending] = useState<Pending | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [reading, setReading] = useState(false)
  const wide = useMedia('(min-width: 1000px)')
  const alive = useRef(true)
  /** Naik setiap kasus diulang, supaya jawaban AI untuk permainan lama dibuang. */
  const round = useRef(0)
  useEffect(() => {
    alive.current = true
    return () => void (alive.current = false)
  }, [])

  const notify = useCallback((n: Omit<Notice, 'key'>) => setNotice({ ...n, key: Date.now() }), [])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), notice.kind === 'petunjuk' ? 4500 : 8000)
    return () => clearTimeout(t)
  }, [notice])

  const left = timeLeft(c, state)
  const share = left / c.minutes
  const current = wide && tab === 'catatan' ? 'lokasi' : tab
  const tabs = wide ? TABS.slice(0, 3) : TABS

  const report = useCallback(
    (out: Outcome) => {
      if (out.refused === 'waktu') notify({ kind: 'info', title: 'Waktumu tidak cukup', text: 'Susun berkas perkara dengan petunjuk yang sudah ada.' })
      if (out.gained) notify({ kind: 'petunjuk', title: out.gained.name, text: out.gained.text })
      return out
    },
    [notify],
  )

  const onExamine = (spot: Spot) => {
    if (state.examined.includes(spot.id) || isLocked(state, spot)) return true
    return !report(act((s) => examine(c, s, spot.id))).refused
  }

  const onAsk = async (suspectId: string, question: string, scripted: boolean) => {
    // Tanpa sisa waktu untuk topik baru, jawaban AI bisa ditolak mesin. Jangan panggil yang berbayar.
    if (scripted || !ai || left < COST.ask) return void report(act((s) => ask(c, s, suspectId, question)))
    setPending({ suspectId, question })
    const started = round.current
    const spoken = await askAi(state, suspectId, question)
    if (!alive.current || started !== round.current) return
    setPending(null)
    const out = report(act((s) => ask(c, s, suspectId, question, spoken ?? undefined)))
    if (!spoken && !out.gained && !out.refused) notify({ kind: 'info', title: 'AI tidak menjawab', text: 'Jawaban ini diambil dari naskah. Permainan tetap berjalan.' })
  }

  const onHint = () => {
    const out = report(act((s) => hint(c, s)))
    if (!out.refused) notify({ kind: 'asisten', title: 'Pesan asisten', text: out.state.hints.at(-1)! })
  }

  const restart = () => {
    round.current++
    act(() => ({ state: newGame(c) }))
    setPending(null)
    setNotice(null)
    setLocId(c.locations[0]!.id)
    setSuspectId(c.suspects[0]!.id)
    setQuestion('')
    setDraft(emptyDraft)
    setTab('lokasi')
  }

  if (state.verdict)
    return (
      <main className="briefing" data-color={c.color}>
        <VerdictView c={c} verdict={state.verdict} onRestart={restart} />
      </main>
    )

  return (
    <div className="play" data-color={c.color}>
      <header className="topbar">
        <a className="icon-button" href="#/" aria-label="Kembali ke meja"><Icon name="kembali" /></a>
        <h1>{c.title}</h1>
        <div className="clock" data-low={share < 0.2}>
          <span>{share < 0.2 ? 'Waktu menipis' : 'Sisa waktu'}</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.b key={left} initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 14, opacity: 0 }} transition={{ duration: 0.25 }}>
              {duration(left)}
            </motion.b>
          </AnimatePresence>
          <span className="bar"><motion.i initial={false} animate={{ scaleX: share }} transition={{ duration: 0.4 }} /></span>
        </div>
        <button className="ghost" onClick={() => setReading(true)} aria-label="Laporan awal"><Icon name="laporan" /><span>Laporan awal</span></button>
        <button className="ghost" onClick={onHint} aria-label={`Minta petunjuk, ${COST.hint} menit`}><Icon name="petunjuk" /><span>Petunjuk ({COST.hint} menit)</span></button>
      </header>

      <div className="workspace">
        <div className="binder">
          <div className="tabs" role="tablist" aria-label="Bagian penyelidikan">
            {tabs.map((t, i) => (
              <button
                key={t.id}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={current === t.id}
                aria-controls="panel"
                tabIndex={current === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={(e) => {
                  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
                  if (!step) return
                  const next = tabs[(i + step + tabs.length) % tabs.length]!.id
                  setTab(next)
                  document.getElementById(`tab-${next}`)?.focus()
                }}
              >
                <Icon name={t.icon} />
                <span>{t.label}</span>
                {t.id === 'catatan' && state.clues.length > 0 && <span className="badge">{state.clues.length}</span>}
              </button>
            ))}
          </div>
          <main className="sheet panel" id="panel" role="tabpanel" aria-labelledby={`tab-${current}`}>
            {left === 0 && current !== 'berkas' && (
              <p className="time-up">Waktu penyelidikan habis. <button className="link" onClick={() => setTab('berkas')}>Susun berkas perkara</button></p>
            )}
            <motion.div key={current} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
              {current === 'lokasi' && <Scene c={c} state={state} locId={locId} setLocId={setLocId} onExamine={onExamine} />}
              {current === 'tersangka' && (
                <Interrogation c={c} state={state} ai={ai} pending={pending} id={suspectId} setId={setSuspectId} question={question} setQuestion={setQuestion} onAsk={onAsk} onShow={(p, clue) => report(act((s) => show(c, s, p, clue)))} />
              )}
              {current === 'berkas' && <CaseFile c={c} state={state} draft={draft} setDraft={setDraft} onSubmit={(d) => act((s) => accuse(c, s, d))} />}
              {current === 'catatan' && <Notebook c={c} state={state} />}
            </motion.div>
          </main>
        </div>
        {wide && <Notebook c={c} state={state} />}
      </div>

      <div className="notice-area" role="status">
        <AnimatePresence>
          {notice && (
            <motion.div
              key={notice.key}
              className="notice"
              data-kind={notice.kind}
              initial={{ opacity: 0, y: wide ? 70 : -50, rotate: -3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={notice.kind === 'petunjuk' && wide ? { opacity: 0, y: -240, scale: 0.6, rotate: 4 } : { opacity: 0, y: wide ? 40 : -30 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            >
              <div>
                <span className="kind">{notice.kind === 'petunjuk' ? 'Petunjuk baru' : notice.kind === 'asisten' ? 'Asisten' : 'Info'}</span>
                <b>{notice.title}</b>
                <p>{notice.text}</p>
              </div>
              <button className="icon-button" onClick={() => setNotice(null)} aria-label="Tutup pesan"><Icon name="tutup" /></button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Modal open={reading} onClose={() => setReading(false)} title="Laporan awal">
        <p><b>{c.victim}</b></p>
        <div className="prose">{c.briefing.map((p) => <p key={p}>{p}</p>)}</div>
      </Modal>
    </div>
  )
}
