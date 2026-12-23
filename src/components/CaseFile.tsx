import { useState } from 'react'
import { findClue, type Accusation, type GameState } from '../../shared/engine.ts'
import type { Case } from '../../shared/types.ts'
import { Modal } from './Modal.tsx'
import { Portrait } from './Portrait.tsx'

export type Draft = Accusation
export const emptyDraft: Draft = { culprit: '', motive: '', method: '', clues: [] }

interface Props {
  c: Case
  state: GameState
  draft: Draft
  setDraft: (d: Draft) => void
  onSubmit: (d: Draft) => void
}

export function CaseFile({ c, state, draft, setDraft, onSubmit }: Props) {
  const [confirm, setConfirm] = useState(false)
  const [tried, setTried] = useState(false)
  const need = Math.min(3, state.clues.length)
  const missing = [
    !draft.culprit && 'pelaku',
    !draft.motive && 'motif',
    !draft.method && 'cara',
    draft.clues.length < need && `${need - draft.clues.length} bukti lagi`,
  ].filter(Boolean)
  const toggle = (id: string) =>
    setDraft({ ...draft, clues: draft.clues.includes(id) ? draft.clues.filter((x) => x !== id) : [...draft.clues, id].slice(0, 3) })

  return (
    <form
      className="case-file"
      onSubmit={(e) => {
        e.preventDefault()
        if (missing.length) return setTried(true)
        setConfirm(true)
      }}
    >
      <p className="lede">Isi berkas ini kalau kamu sudah yakin. Kejaksaan hanya menerimanya satu kali.</p>

      <fieldset>
        <legend>Siapa pelakunya?</legend>
        <div className="culprits">
          {c.suspects.map((s) => (
            <label key={s.id}>
              <input type="radio" name="pelaku" checked={draft.culprit === s.id} onChange={() => setDraft({ ...draft, culprit: s.id })} />
              <Portrait suspect={s} />
              <span>{s.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {([['motive', 'Apa motifnya?', c.motives], ['method', 'Bagaimana caranya?', c.methods]] as const).map(([field, legend, options]) => (
        <fieldset key={field}>
          <legend>{legend}</legend>
          <div className="options">
            {options.map((o) => (
              <label key={o.id}>
                <input type="radio" name={field} checked={draft[field] === o.id} onChange={() => setDraft({ ...draft, [field]: o.id })} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <fieldset>
        <legend>Tiga bukti terkuat ({draft.clues.length} dari 3)</legend>
        {state.clues.length === 0 && <p className="empty">Belum ada bukti di buku catatan.</p>}
        <div className="options">
          {state.clues.map((id) => (
            <label key={id}>
              <input type="checkbox" checked={draft.clues.includes(id)} disabled={!draft.clues.includes(id) && draft.clues.length >= 3} onChange={() => toggle(id)} />
              <span>{findClue(c, id)!.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <button className="primary">Ajukan berkas</button>
      <p className="error" role="alert">{tried && missing.length > 0 && `Belum lengkap: pilih ${missing.join(', ')}.`}</p>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Ajukan berkas sekarang?">
        <p>
          Kamu menuduh <b>{c.suspects.find((s) => s.id === draft.culprit)?.name}</b>. Setelah diajukan, penyelidikan ditutup.
        </p>
        <div className="actions">
          <button type="button" className="primary" onClick={() => onSubmit(draft)}>Ajukan berkas</button>
          <button type="button" className="quiet" onClick={() => setConfirm(false)}>Periksa lagi</button>
        </div>
      </Modal>
    </form>
  )
}
