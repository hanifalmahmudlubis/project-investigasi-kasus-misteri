import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { isValidSave, newGame, type GameState, type Outcome, type SpokenReply, type Verdict } from '../shared/engine.ts'
import type { Case } from '../shared/types.ts'

const key = (id: string) => `ai-detective/${id}`
const resultKey = (id: string) => `ai-detective/hasil/${id}`

export type Result = Pick<Verdict, 'total' | 'rank'>

/** Hasil terakhir tetap ada walau kasusnya diselidiki lagi dari awal. */
export function loadResult(c: Case): Result | null {
  try {
    const r = JSON.parse(localStorage.getItem(resultKey(c.id)) ?? 'null') as Partial<Result> | null
    return r && typeof r.total === 'number' && ['P-21', 'P-19', 'SP3'].includes(r.rank ?? '') ? (r as Result) : null
  } catch {
    return null
  }
}

export function loadGame(c: Case): GameState | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key(c.id)) ?? 'null')
    return isValidSave(c, saved) ? saved : null
  } catch {
    return null
  }
}

function saveGame(s: GameState) {
  try {
    localStorage.setItem(key(s.caseId), JSON.stringify(s))
    if (s.verdict) localStorage.setItem(resultKey(s.caseId), JSON.stringify({ total: s.verdict.total, rank: s.verdict.rank }))
  } catch {
    // Penyimpanan penuh atau diblokir: permainan tetap jalan tanpa simpanan.
  }
}

export function clearGame(c: Case) {
  try {
    localStorage.removeItem(key(c.id))
  } catch {
    // Sama seperti di atas.
  }
}

/** Keadaan satu kasus. `act` selalu bekerja pada keadaan terbaru, juga setelah menunggu AI. */
export function useGame(c: Case) {
  const [state, setState] = useState(() => loadGame(c) ?? newGame(c))
  const latest = useRef(state)
  useEffect(() => saveGame(state), [state])
  const act = useCallback((fn: (s: GameState) => Outcome): Outcome => {
    const out = fn(latest.current)
    latest.current = out.state
    setState(out.state)
    return out
  }, [])
  return { state, act }
}

function subscribe(onChange: () => void) {
  addEventListener('hashchange', onChange)
  return () => removeEventListener('hashchange', onChange)
}

export const useHash = () => useSyncExternalStore(subscribe, () => location.hash.replace(/^#\/?/, ''))
export const go = (path: string) => void (location.hash = path ? `/${path}` : '/')

export function useMedia(query: string) {
  return useSyncExternalStore(
    useCallback(
      (cb: () => void) => {
        const m = matchMedia(query)
        m.addEventListener('change', cb)
        return () => m.removeEventListener('change', cb)
      },
      [query],
    ),
    () => matchMedia(query).matches,
  )
}

export function useAiStatus() {
  const [ai, setAi] = useState(false)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let stopped = false
    // Server bisa saja belum siap saat halaman dibuka, jadi dicoba beberapa kali.
    const check = async (tries: number) => {
      const status = await fetch('/api/status')
        .then((r) => (r.ok ? (r.json() as Promise<{ ai?: boolean }>) : null))
        .catch(() => null)
      if (stopped) return
      if (status) setAi(status.ai === true)
      else if (tries > 1) timer = setTimeout(() => void check(tries - 1), 1500)
    }
    void check(5)
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [])
  return ai
}

/** Jawaban AI, atau null bila AI gagal sehingga naskah harus dipakai. */
export async function askAi(s: GameState, suspectId: string, question: string): Promise<SpokenReply | null> {
  try {
    const res = await fetch('/api/interogasi', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: AbortSignal.timeout(25_000),
      body: JSON.stringify({
        caseId: s.caseId,
        suspectId,
        clues: s.clues,
        shown: s.shown.filter((k) => k.startsWith(`${suspectId}/`)).map((k) => k.slice(suspectId.length + 1)),
        history: (s.chats[suspectId] ?? []).slice(-12).map(({ from, text }) => ({ from, text })),
        question,
      }),
    })
    return res.ok ? ((await res.json()) as SpokenReply) : null
  } catch {
    return null
  }
}

export function duration(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h} jam`, (m || !h) && `${m} menit`].filter(Boolean).join(' ')
}
