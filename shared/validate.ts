import type { Case } from './types.ts'

export const COST = { examine: 10, ask: 5, confront: 10, hint: 15 } as const

interface Source {
  cost: number
  needs: string[]
}

/** Semua cara mendapatkan setiap petunjuk. */
function sources(c: Case): Map<string, Source[]> {
  const out = new Map<string, Source[]>()
  const add = (clue: string | undefined, cost: number, needs: string[] = []) => {
    if (clue) out.set(clue, [...(out.get(clue) ?? []), { cost, needs }])
  }
  for (const l of c.locations) for (const s of l.spots) add(s.clue, COST.examine, s.requires)
  for (const s of c.suspects) {
    for (const t of s.topics) add(t.clue, COST.ask, t.requires)
    for (const k of s.confrontations) add(k.clue, COST.confront, [k.shows])
  }
  return out
}

/** Waktu minimum untuk mengumpulkan semua bukti kuat beserta prasyaratnya. */
export function minimumMinutes(c: Case): number {
  const src = sources(c)
  const got = new Set<string>()
  let total = 0
  const visit = (id: string) => {
    if (got.has(id)) return
    got.add(id)
    const s = src.get(id)?.[0]
    if (!s) return
    total += s.cost
    s.needs.forEach(visit)
  }
  c.solution.keyClues.forEach(visit)
  return total
}

/** Waktu untuk melakukan semua hal yang ada di kasus. */
export function fullMinutes(c: Case): number {
  const spots = c.locations.flatMap((l) => l.spots).length
  const topics = c.suspects.flatMap((s) => s.topics).length
  const conf = c.suspects.flatMap((s) => s.confrontations).length
  return spots * COST.examine + topics * COST.ask + conf * COST.confront
}

/** Memeriksa kasus. Daftar kosong berarti kasus sah dan bisa diselesaikan. */
export function validateCase(c: Case): string[] {
  const err: string[] = []
  const unique = (what: string, ids: string[]) => {
    const seen = new Set<string>()
    for (const id of ids) {
      if (seen.has(id)) err.push(`${what} ganda: ${id}`)
      seen.add(id)
    }
  }
  const clueIds = new Set(c.clues.map((x) => x.id))
  const ref = (where: string, ids: (string | undefined)[]) => {
    for (const id of ids) if (id && !clueIds.has(id)) err.push(`${where} merujuk petunjuk tak dikenal: ${id}`)
  }

  unique('petunjuk', c.clues.map((x) => x.id))
  unique('lokasi', c.locations.map((x) => x.id))
  unique('titik', c.locations.flatMap((l) => l.spots.map((s) => s.id)))
  unique('tersangka', c.suspects.map((x) => x.id))

  for (const l of c.locations) {
    for (const p of l.plan) {
      if (p.x < 2 || p.y < 2 || p.x + p.w > 98 || p.y + p.h > 58) err.push(`perabot keluar denah: ${l.id}/${p.label}`)
    }
    for (const s of l.spots) {
      ref(`titik ${s.id}`, [s.clue, ...(s.requires ?? [])])
      if (s.x < 5 || s.x > 95 || s.y < 6 || s.y > 54) err.push(`titik keluar denah: ${s.id}`)
      if (s.requires?.length && !s.lockedText) err.push(`titik ${s.id} butuh lockedText`)
    }
    for (const [i, a] of l.spots.entries())
      for (const b of l.spots.slice(i + 1))
        if (Math.hypot(a.x - b.x, a.y - b.y) < 12) err.push(`titik terlalu rapat: ${a.id} dan ${b.id}`)
  }

  for (const s of c.suspects) {
    unique(`topik ${s.id}`, s.topics.map((t) => t.id))
    unique(`konfrontasi ${s.id}`, s.confrontations.map((k) => k.shows))
    for (const t of s.topics) {
      ref(`topik ${s.id}/${t.id}`, [t.clue, ...(t.requires ?? [])])
      if (t.keywords.some((k) => k !== k.toLowerCase())) err.push(`kata kunci harus huruf kecil: ${s.id}/${t.id}`)
    }
    for (const k of s.confrontations) ref(`konfrontasi ${s.id}`, [k.shows, k.clue])
    if (!s.topics.some((t) => !t.requires?.length)) err.push(`tersangka ${s.id} tidak punya topik awal`)
  }

  const src = sources(c)
  const reached = new Set<string>()
  for (let grew = true; grew; ) {
    grew = false
    for (const [id, list] of src)
      if (!reached.has(id) && list.some((s) => s.needs.every((n) => reached.has(n)))) {
        reached.add(id)
        grew = true
      }
  }
  for (const id of clueIds) if (!reached.has(id)) err.push(`petunjuk tidak bisa didapat: ${id}`)

  const { solution: s } = c
  if (!c.suspects.some((x) => x.id === s.culprit)) err.push('pelaku tidak ada di daftar tersangka')
  if (!c.motives.some((x) => x.id === s.motive)) err.push('motif tidak ada di pilihan')
  if (!c.methods.some((x) => x.id === s.method)) err.push('cara tidak ada di pilihan')
  if (s.keyClues.length < 3) err.push('bukti kuat minimal tiga')
  ref('bukti kuat', s.keyClues)
  if (minimumMinutes(c) > c.minutes * 0.7) err.push('waktu terlalu sempit untuk jalur minimum')
  return err
}
