import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, trimHistory } from '../server/app.ts'
import { model, type Interrogator } from '../server/interrogate.ts'
import { buildSystem } from '../server/prompt.ts'
import { cases } from '../shared/cases/index.ts'
import { openTopics } from '../shared/engine.ts'

let server: Server | undefined
afterEach(() => void server?.close())

async function start(ai: Interrogator | null) {
  const s = createApp({ ai }).listen(0, '127.0.0.1')
  server = s
  await new Promise((r) => s.once('listening', r))
  const base = `http://127.0.0.1:${(s.address() as AddressInfo).port}`
  return (body: unknown) =>
    fetch(`${base}/api/interogasi`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
}

const good = { caseId: 'kopi-terakhir', suspectId: 'ratna', clues: [], history: [], question: 'Ibu di mana?' }
const reply = { topicId: 'alibi', reply: 'Di pengajian.', emotion: 'sedih' as const }

describe('prompt', () => {
  it('tidak pernah memuat topik terkunci, reaksi tersembunyi, atau solusi', () => {
    for (const c of cases)
      for (const p of c.suspects) {
        const prompt = buildSystem(c, p, [])
        const open = openTopics(p, [])
        for (const t of p.topics.filter((x) => !open.includes(x))) expect(prompt).not.toContain(t.answer)
        for (const k of p.confrontations) expect(prompt).not.toContain(k.answer)
        for (const e of c.solution.epilogue) expect(prompt).not.toContain(e)
        for (const m of [...c.motives, ...c.methods]) expect(prompt).not.toContain(m.label)
      }
  })
})

describe('pengakuan', () => {
  it('hanya masuk ke prompt setelah buktinya dimiliki dan ditunjukkan', () => {
    for (const c of cases)
      for (const p of c.suspects)
        for (const k of p.confrontations) {
          expect(buildSystem(c, p, [k.shows], [k.shows])).toContain(k.answer)
          expect(buildSystem(c, p, [k.shows], [])).not.toContain(k.answer)
          expect(buildSystem(c, p, [], [k.shows])).not.toContain(k.answer)
        }
  })
})

describe('server', () => {
  it('membaca CLAUDE_MODEL setelah modul dimuat', () => {
    vi.stubEnv('CLAUDE_MODEL', 'model-lain')
    expect(model()).toBe('model-lain')
    vi.unstubAllEnvs()
  })

  it('menolak bila AI mati', async () => expect((await (await start(null))(good)).status).toBe(503))

  it('meneruskan jawaban AI', async () => {
    const res = await (await start(async () => reply))(good)
    expect(await res.json()).toEqual(reply)
  })

  it('menolak masukan rusak, terlalu panjang, dan tersangka palsu', async () => {
    const post = await start(async () => reply)
    expect((await post('{rusak')).status).toBe(400)
    expect((await post({ ...good, question: 'a'.repeat(301) })).status).toBe(400)
    expect((await post({ ...good, suspectId: 'hantu' })).status).toBe(404)
    expect((await post('"' + 'a'.repeat(40_000) + '"')).status).toBe(413)
  })

  it('mengembalikan 502 tanpa membocorkan galat', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await (await start(async () => { throw new Error('rahasia internal') }))(good)
    expect(res.status).toBe(502)
    expect(await res.text()).not.toContain('rahasia')
    log.mockRestore()
  })

  it('membatasi dua puluh permintaan per menit', async () => {
    const post = await start(async () => reply)
    const codes: number[] = []
    for (let i = 0; i < 21; i++) codes.push((await post(good)).status)
    expect(codes.slice(0, 20).every((x) => x === 200)).toBe(true)
    expect(codes[20]).toBe(429)
  })

  it('memulai riwayat dari ucapan pemain', () =>
    expect(trimHistory([{ from: 'tersangka', text: 'a' }, { from: 'pemain', text: 'b' }])).toEqual([{ from: 'pemain', text: 'b' }]))
})
