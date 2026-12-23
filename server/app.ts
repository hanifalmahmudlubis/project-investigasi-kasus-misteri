import express, { type NextFunction, type Request, type Response } from 'express'
import { z } from 'zod'
import { findCase } from '../shared/cases/index.ts'
import { findSuspect } from '../shared/engine.ts'
import { model, type Interrogator, type Turn } from './interrogate.ts'

const Body = z.object({
  caseId: z.string().max(60),
  suspectId: z.string().max(60),
  clues: z.array(z.string().max(60)).max(60),
  /** Petunjuk yang sudah ditunjukkan kepada tersangka ini. */
  shown: z.array(z.string().max(60)).max(60).default([]),
  history: z.array(z.object({ from: z.enum(['pemain', 'tersangka']), text: z.string().min(1).max(2000) })).max(12),
  question: z.string().trim().min(1).max(300),
})

const PER_MINUTE = 20

/** Percakapan yang dikirim ke AI harus dimulai oleh pemain. */
export function trimHistory(history: Turn[]): Turn[] {
  const start = history.findIndex((h) => h.from === 'pemain')
  return start < 0 ? [] : history.slice(start)
}

export function createApp(options: { ai: Interrogator | null; staticDir?: string }) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '32kb' }))

  const hits = new Map<string, { count: number; until: number }>()
  const overLimit = (ip: string) => {
    const now = Date.now()
    if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k)
    const h = hits.get(ip)
    if (!h || h.until < now) {
      hits.set(ip, { count: 1, until: now + 60_000 })
      return false
    }
    return ++h.count > PER_MINUTE
  }

  app.get('/api/status', (_req, res) => {
    res.json({ ai: options.ai !== null, model: options.ai ? model() : null })
  })

  app.post('/api/interogasi', async (req, res) => {
    if (!options.ai) return void res.status(503).json({ error: 'Mode AI tidak aktif.' })
    const body = Body.safeParse(req.body)
    if (!body.success) return void res.status(400).json({ error: 'Permintaan tidak lengkap atau terlalu panjang.' })
    const { caseId, suspectId, clues, shown, history, question } = body.data
    const c = findCase(caseId)
    const suspect = c && findSuspect(c, suspectId)
    if (!c || !suspect) return void res.status(404).json({ error: 'Kasus atau tersangka tidak ditemukan.' })
    if (overLimit(req.ip ?? '')) return void res.status(429).json({ error: 'Terlalu banyak pertanyaan. Tunggu satu menit.' })
    try {
      res.json(await options.ai(c, suspect, clues, shown, trimHistory(history), question))
    } catch (e) {
      console.error('Interogasi AI gagal:', e instanceof Error ? e.message : e)
      res.status(502).json({ error: 'AI tidak menjawab.' })
    }
  })

  app.use('/api', (_req, res) => void res.status(404).json({ error: 'Alamat tidak ditemukan.' }))
  app.use((err: { status?: number }, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(err)
    res.status(err.status ?? 500).json({ error: 'Permintaan tidak bisa dibaca.' })
  })

  if (options.staticDir) app.use(express.static(options.staticDir))
  return app
}
