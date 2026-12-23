import { useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { COST, findClue, openTopics, type ChatLine, type GameState } from '../../shared/engine.ts'
import type { Case } from '../../shared/types.ts'
import { Icon } from './Icon.tsx'
import { Modal } from './Modal.tsx'
import { Portrait } from './Portrait.tsx'

/** Menampilkan teks huruf demi huruf. Klik untuk langsung melihat semuanya. */
function Typed({ text, onGrow }: { text: string; onGrow: () => void }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n >= text.length) return
    const t = setTimeout(() => setN(n + 2), 28)
    if (n % 40 === 0) onGrow()
    return () => clearTimeout(t)
  }, [n, text, onGrow])
  return (
    <span onClick={() => setN(text.length)}>
      <span aria-hidden="true">{text.slice(0, n)}<span className="untyped">{text.slice(n)}</span></span>
      <span className="sr-only">{text}</span>
    </span>
  )
}

export interface Pending {
  suspectId: string
  question: string
}

interface Props {
  c: Case
  state: GameState
  ai: boolean
  pending: Pending | null
  id: string
  setId: (id: string) => void
  question: string
  setQuestion: (text: string) => void
  onAsk: (suspectId: string, question: string, scripted: boolean) => void
  onShow: (suspectId: string, clueId: string) => void
}

export function Interrogation({ c, state, ai, pending, id, setId, question, setQuestion, onAsk, onShow }: Props) {
  const [picking, setPicking] = useState(false)
  const reduced = useReducedMotion()
  const suspect = c.suspects.find((s) => s.id === id)!
  const lines = state.chats[id] ?? []
  const last = lines.at(-1)
  const topics = openTopics(suspect, state.clues).filter((t) => !state.asked.includes(`${id}/${t.id}`))
  const waiting = pending?.suspectId === id

  // Hanya jawaban yang datang selagi layar ini terbuka yang diketik.
  const seen = useRef<Record<string, number>>({})
  seen.current[id] ??= lines.length
  const isFresh = (i: number) => !reduced && i === lines.length - 1 && i >= seen.current[id]!

  const log = useRef<HTMLDivElement>(null)
  // scrollTo mengembalikan Promise di peramban baru, jadi hasilnya tidak boleh diteruskan ke useEffect.
  const scrollDown = useCallback(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [])
  useEffect(scrollDown, [lines.length, waiting, id, scrollDown])

  const pairs: { q: ChatLine; a?: ChatLine; at: number }[] = []
  lines.forEach((l, i) => {
    if (l.from === 'pemain') pairs.push({ q: l, at: i + 1 })
    else if (pairs.length) pairs.at(-1)!.a = l
  })
  const caught = state.shown.filter((k) => k.startsWith(`${id}/`) && suspect.confrontations.some((x) => k === `${id}/${x.shows}`)).length

  const choose = (next: string) => {
    seen.current[id] = lines.length
    setId(next)
    setQuestion('')
  }

  return (
    <div className="interrogation">
      <div className="people" role="group" aria-label="Pilih tersangka">
        {c.suspects.map((s) => (
          <button key={s.id} aria-pressed={s.id === id} onClick={() => choose(s.id)}>
            <Portrait suspect={s} />
            <span><b>{s.name}</b><small>{s.role}</small></span>
          </button>
        ))}
      </div>

      <div className="room">
        <aside className={waiting ? 'subject thinking' : 'subject'}>
          <Portrait suspect={suspect} emotion={last?.from === 'tersangka' ? last.emotion : 'tenang'} shake={caught} />
          <div>
            <h2>{suspect.name}</h2>
            <p>{suspect.age} tahun, {suspect.role.toLowerCase()}</p>
            <p>{suspect.intro}</p>
          </div>
        </aside>

        <div className="transcript">
          <div className="log" ref={log} role="log" aria-label={`Berita acara ${suspect.name}`} tabIndex={0}>
            <p className="greeting">{suspect.greeting}</p>
            <ol>
              {pairs.map((p) => (
                <li key={p.at}>
                  <p className="q">{p.q.text}</p>
                  {p.a && (
                    <p className="a">
                      {isFresh(p.at) ? <Typed key={`${id}-${p.at}`} text={p.a.text} onGrow={scrollDown} /> : p.a.text}
                      {p.a.ai && <span className="ai-tag">Diperankan AI</span>}
                    </p>
                  )}
                </li>
              ))}
              {waiting && (
                <li>
                  <p className="q">{pending.question}</p>
                  <p className="a dots" aria-label={`${suspect.name} sedang berpikir`}><i /><i /><i /></p>
                </li>
              )}
            </ol>
          </div>

          {topics.length > 0 && (
            <div className="suggestions" role="group" aria-label="Pertanyaan yang bisa diajukan">
              {topics.map((t) => (
                <button key={t.id} disabled={pending !== null} onClick={() => onAsk(id, t.label, true)}>{t.label}</button>
              ))}
            </div>
          )}

          <form
            className="ask"
            onSubmit={(e) => {
              e.preventDefault()
              if (!question.trim() || pending) return
              onAsk(id, question.trim(), false)
              setQuestion('')
            }}
          >
            <label className="sr-only" htmlFor="tanya">Pertanyaan untuk {suspect.name}</label>
            <input id="tanya" value={question} maxLength={300} autoComplete="off" onChange={(e) => setQuestion(e.target.value)} placeholder="Ketik pertanyaanmu sendiri" />
            <button className="primary" disabled={pending !== null || !question.trim()} aria-label="Tanyakan"><Icon name="kirim" /></button>
            <button type="button" className="secondary" disabled={state.clues.length === 0 || pending !== null} onClick={() => setPicking(true)}>Tunjukkan bukti</button>
          </form>
          <p className="fine">
            Jawaban baru {COST.ask} menit, menunjukkan bukti {COST.confront} menit. {ai ? 'AI bisa keliru soal detail; pegang isi buku catatan.' : 'Pertanyaan di luar topik tidak memotong waktu.'}
          </p>
        </div>
      </div>

      <Modal open={picking} onClose={() => setPicking(false)} title={`Tunjukkan apa kepada ${suspect.name}?`}>
        <ul className="picker">
          {state.clues.map((clueId) => {
            const clue = findClue(c, clueId)!
            const done = state.shown.includes(`${id}/${clueId}`)
            return (
              <li key={clueId}>
                <button disabled={done} onClick={() => { setPicking(false); onShow(id, clueId) }}>
                  <b>{clue.name}</b>
                  <span>{done ? 'Sudah pernah ditunjukkan.' : clue.text}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Modal>
    </div>
  )
}
