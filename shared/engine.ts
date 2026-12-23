import type { Case, Clue, Emotion, Spot, Suspect, Topic } from './types.ts'
import { COST } from './validate.ts'

export { COST }

export interface ChatLine {
  from: 'pemain' | 'tersangka'
  text: string
  emotion?: Emotion
  /** Jawaban ini ditulis AI, bukan naskah. */
  ai?: boolean
}

export interface Accusation {
  culprit: string
  motive: string
  method: string
  clues: string[]
}

export type Rank = 'P-21' | 'P-19' | 'SP3'

export interface Verdict {
  accusation: Accusation
  rank: Rank
  total: number
  parts: { label: string; got: number; max: number }[]
}

export interface GameState {
  caseId: string
  /** Menit terpakai. */
  used: number
  /** Urut waktu didapat. */
  clues: string[]
  examined: string[]
  /** "tersangka/topik" */
  asked: string[]
  /** "tersangka/petunjuk" */
  shown: string[]
  chats: Record<string, ChatLine[]>
  hints: string[]
  verdict?: Verdict
}

export interface Outcome {
  state: GameState
  /** Petunjuk yang baru didapat lewat tindakan ini. */
  gained?: Clue
  /** Alasan tindakan ditolak. Keadaan tidak berubah. */
  refused?: 'waktu' | 'selesai'
}

export const newGame = (c: Case): GameState => ({
  caseId: c.id,
  used: 0,
  clues: [],
  examined: [],
  asked: [],
  shown: [],
  chats: {},
  hints: [],
})

export const timeLeft = (c: Case, s: GameState) => Math.max(0, c.minutes - s.used)
export const findClue = (c: Case, id: string) => c.clues.find((x) => x.id === id)
export const findSuspect = (c: Case, id: string) => c.suspects.find((x) => x.id === id)

const has = (clues: readonly string[], needs?: string[]) => (needs ?? []).every((n) => clues.includes(n))

export const isLocked = (s: GameState, spot: Spot) => !has(s.clues, spot.requires)

export const openTopics = (suspect: Suspect, clues: readonly string[]): Topic[] =>
  suspect.topics.filter((t) => has(clues, t.requires))

function spend(c: Case, s: GameState, cost: number): Outcome['refused'] {
  if (s.verdict) return 'selesai'
  if (timeLeft(c, s) < cost) return 'waktu'
}

function gain(c: Case, s: GameState, clueId?: string): Pick<Outcome, 'state' | 'gained'> {
  if (!clueId || s.clues.includes(clueId)) return { state: s }
  return { state: { ...s, clues: [...s.clues, clueId] }, gained: findClue(c, clueId) }
}

const say = (s: GameState, suspectId: string, ...lines: ChatLine[]): GameState => ({
  ...s,
  chats: { ...s.chats, [suspectId]: [...(s.chats[suspectId] ?? []), ...lines] },
})

export function examine(c: Case, s: GameState, spotId: string): Outcome {
  const spot = c.locations.flatMap((l) => l.spots).find((x) => x.id === spotId)
  if (!spot || isLocked(s, spot) || s.examined.includes(spotId)) return { state: s }
  const refused = spend(c, s, COST.examine)
  if (refused) return { state: s, refused }
  return gain(c, { ...s, used: s.used + COST.examine, examined: [...s.examined, spotId] }, spot.clue)
}

const normalize = (t: string) =>
  ` ${t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()} `

/** Mencari topik terbuka yang paling cocok dengan pertanyaan bebas. */
export function matchTopic(suspect: Suspect, clues: readonly string[], question: string): Topic | undefined {
  const q = normalize(question)
  let best: Topic | undefined
  let bestScore = 0
  for (const t of openTopics(suspect, clues)) {
    if (normalize(t.label) === q) return t
    let score = 0
    for (const k of t.keywords) {
      const key = normalize(k)
      // Awalan kata ikut dihitung supaya "fakturnya" cocok dengan "faktur".
      if (q.includes(key)) score += key.length + 2
      else if (key.length > 5 && q.includes(key.trimEnd())) score += key.length
    }
    if (score > bestScore) [best, bestScore] = [t, score]
  }
  return best
}

export interface SpokenReply {
  topicId: string | null
  reply: string
  emotion: Emotion
}

/**
 * Mengajukan pertanyaan. `spoken` adalah jawaban AI; tanpa itu naskah dipakai.
 * Hanya topik baru yang memotong waktu.
 */
export function ask(c: Case, s: GameState, suspectId: string, question: string, spoken?: SpokenReply): Outcome {
  const suspect = findSuspect(c, suspectId)
  if (!suspect || !question.trim()) return { state: s }
  const topic = spoken
    ? openTopics(suspect, s.clues).find((t) => t.id === spoken.topicId)
    : matchTopic(suspect, s.clues, question)
  const key = topic && `${suspectId}/${topic.id}`
  const fresh = key !== undefined && !s.asked.includes(key)

  const refused = spend(c, s, fresh ? COST.ask : 0)
  if (refused) return { state: s, refused }

  const line: ChatLine = spoken
    ? { from: 'tersangka', text: spoken.reply, emotion: spoken.emotion, ai: true }
    : { from: 'tersangka', text: topic?.answer ?? suspect.deflect, emotion: topic?.emotion ?? 'tenang' }
  const next = say(s, suspectId, { from: 'pemain', text: question.trim() }, line)
  if (!fresh) return { state: next }
  return gain(c, { ...next, used: s.used + COST.ask, asked: [...s.asked, key] }, topic!.clue)
}

export function show(c: Case, s: GameState, suspectId: string, clueId: string): Outcome {
  const suspect = findSuspect(c, suspectId)
  const clue = findClue(c, clueId)
  const key = `${suspectId}/${clueId}`
  if (!suspect || !clue || !s.clues.includes(clueId) || s.shown.includes(key)) return { state: s }
  const refused = spend(c, s, COST.confront)
  if (refused) return { state: s, refused }
  const hit = suspect.confrontations.find((k) => k.shows === clueId)
  const next = say(
    s,
    suspectId,
    { from: 'pemain', text: `Menunjukkan: ${clue.name}.` },
    { from: 'tersangka', text: hit?.answer ?? suspect.shrug, emotion: hit?.emotion ?? 'tenang' },
  )
  return gain(c, { ...next, used: s.used + COST.confront, shown: [...s.shown, key] }, hit?.clue)
}

const ALL_FOUND = 'Semua petunjuk sudah di tanganmu. Cocokkan jam dan ucapan mereka, lalu susun berkasnya.'

/** Arahan berikutnya. Petunjuk yang menuju bukti kuat didahulukan. */
export function nextHint(c: Case, s: GameState): string {
  const wanted = new Set<string>()
  const steps: { clue: string; needs: string[]; text: string }[] = []
  for (const l of c.locations)
    for (const p of l.spots)
      if (p.clue) steps.push({ clue: p.clue, needs: p.requires ?? [], text: `Masih ada yang perlu dilihat di ${l.name}. Coba periksa ${p.label.toLowerCase()}.` })
  for (const p of c.suspects) {
    for (const t of p.topics)
      if (t.clue) steps.push({ clue: t.clue, needs: t.requires ?? [], text: `${p.name} belum cerita semuanya. Coba tanyakan: "${t.label}"` })
    for (const k of p.confrontations)
      if (k.clue) steps.push({ clue: k.clue, needs: [k.shows], text: `Coba tunjukkan "${findClue(c, k.shows)?.name}" kepada ${p.name}.` })
  }
  const want = (id: string) => {
    if (wanted.has(id)) return
    wanted.add(id)
    steps.filter((x) => x.clue === id).forEach((x) => x.needs.forEach(want))
  }
  c.solution.keyClues.forEach(want)
  const ready = steps.filter((x) => !s.clues.includes(x.clue) && has(s.clues, x.needs))
  const pick = ready.find((x) => wanted.has(x.clue)) ?? ready[0]
  return pick?.text ?? ALL_FOUND
}

/** Arahan yang sudah pernah dibeli, atau kabar bahwa semua sudah ditemukan, tidak ditagih lagi. */
export function hint(c: Case, s: GameState): Outcome {
  const text = nextHint(c, s)
  const cost = text === ALL_FOUND || s.hints.includes(text) ? 0 : COST.hint
  const refused = spend(c, s, cost)
  if (refused) return { state: s, refused }
  return { state: { ...s, used: s.used + cost, hints: [...s.hints.filter((h) => h !== text), text] } }
}

export function judge(c: Case, s: GameState, a: Accusation): Verdict {
  const right = a.culprit === c.solution.culprit
  const strong = [...new Set(a.clues)].filter((id) => s.clues.includes(id) && c.solution.keyClues.includes(id))
  const bonus = Math.round((timeLeft(c, s) / c.minutes) * 20)
  const parts = [
    { label: 'Pelaku', got: right ? 40 : 0, max: 40 },
    { label: 'Motif', got: right && a.motive === c.solution.motive ? 20 : 0, max: 20 },
    { label: 'Cara', got: right && a.method === c.solution.method ? 15 : 0, max: 15 },
    { label: 'Bukti kuat', got: right ? Math.min(3, strong.length) * 5 : 0, max: 15 },
    { label: 'Sisa waktu', got: right ? Math.min(10, bonus) : 0, max: 10 },
  ]
  const total = parts.reduce((n, p) => n + p.got, 0)
  const complete = a.motive === c.solution.motive && a.method === c.solution.method && strong.length >= 2
  return { accusation: a, parts, total, rank: !right ? 'SP3' : complete ? 'P-21' : 'P-19' }
}

/** Mengajukan berkas. Selalu boleh, juga saat waktu habis. */
export function accuse(c: Case, s: GameState, a: Accusation): Outcome {
  if (s.verdict) return { state: s, refused: 'selesai' }
  return { state: { ...s, verdict: judge(c, s, a) } }
}

/** Memastikan simpanan lama masih cocok dengan data kasus. */
export function isValidSave(c: Case, v: unknown): v is GameState {
  if (typeof v !== 'object' || v === null) return false
  const s = v as Partial<GameState>
  const strings = (x: unknown): x is string[] => Array.isArray(x) && x.every((i) => typeof i === 'string')
  return (
    s.caseId === c.id &&
    typeof s.used === 'number' &&
    strings(s.clues) &&
    s.clues.every((id) => findClue(c, id)) &&
    strings(s.examined) &&
    strings(s.asked) &&
    strings(s.shown) &&
    strings(s.hints) &&
    typeof s.chats === 'object' &&
    s.chats !== null
  )
}
