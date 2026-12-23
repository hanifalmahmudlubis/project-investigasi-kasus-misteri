import { describe, expect, it } from 'vitest'
import { cases } from '../shared/cases/index.ts'
import { accuse, ask, examine, isLocked, newGame, openTopics, show, type GameState } from '../shared/engine.ts'
import type { Case } from '../shared/types.ts'
import { validateCase } from '../shared/validate.ts'

/** Mengumpulkan petunjuk tertentu lewat tindakan yang sah, termasuk prasyaratnya. */
function collect(c: Case, start: GameState, target: string): GameState {
  let s = start
  if (s.clues.includes(target)) return s
  for (const spot of c.locations.flatMap((l) => l.spots))
    if (spot.clue === target) {
      for (const n of spot.requires ?? []) s = collect(c, s, n)
      return examine(c, s, spot.id).state
    }
  for (const p of c.suspects) {
    for (const t of p.topics)
      if (t.clue === target) {
        for (const n of t.requires ?? []) s = collect(c, s, n)
        return ask(c, s, p.id, t.label).state
      }
    for (const k of p.confrontations)
      if (k.clue === target) return show(c, collect(c, s, k.shows), p.id, k.shows).state
  }
  throw new Error(`tidak ada sumber untuk ${target}`)
}

describe.each(cases.map((c) => [c.title, c] as const))('%s', (_title, c) => {
  it('lolos validator', () => expect(validateCase(c)).toEqual([]))

  it('bisa dimenangkan dengan P-21 lewat tindakan yang sah', () => {
    let s = newGame(c)
    for (const id of c.solution.keyClues) s = collect(c, s, id)
    expect(c.solution.keyClues.every((id) => s.clues.includes(id))).toBe(true)
    const { culprit, motive, method, keyClues } = c.solution
    const v = accuse(c, s, { culprit, motive, method, clues: keyClues.slice(0, 3) }).state.verdict!
    expect(v.rank).toBe('P-21')
  })

  it('pelaku punya kebohongan yang bisa dipatahkan', () => {
    expect(c.suspects.find((x) => x.id === c.solution.culprit)!.confrontations.length).toBeGreaterThan(0)
  })

  it('setiap pertanyaan siap pakai cocok dengan topiknya sendiri', () => {
    const all = c.clues.map((x) => x.id)
    for (const p of c.suspects)
      for (const t of openTopics(p, all)) {
        const s = ask(c, { ...newGame(c), clues: all }, p.id, t.label).state
        expect(s.asked).toEqual([`${p.id}/${t.id}`])
      }
  })

  it('persona tidak menyebut kesalahan tokoh', () => {
    for (const p of c.suspects) expect(p.persona.toLowerCase()).not.toMatch(/pelaku|bersalah|membunuh|mencuri/)
  })

  it('titik terkunci tidak memotong waktu', () => {
    const s = newGame(c)
    for (const spot of c.locations.flatMap((l) => l.spots).filter((x) => isLocked(s, x)))
      expect(examine(c, s, spot.id).state).toBe(s)
  })
})
