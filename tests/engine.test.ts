import { describe, expect, it } from 'vitest'
import { kopiTerakhir as c } from '../shared/cases/kopi-terakhir.ts'
import { accuse, ask, examine, hint, isValidSave, judge, newGame, nextHint, show, timeLeft } from '../shared/engine.ts'

const right = { culprit: 'darmawan', motive: 'faktur', method: 'timbangan', clues: ['karcis', 'faktur-ganda', 'log-sangrai'] }

describe('memeriksa titik', () => {
  it('memberi petunjuk dan memotong 10 menit sekali saja', () => {
    const a = examine(c, newGame(c), 'mesin')
    expect(a.gained?.id).toBe('log-sangrai')
    expect(a.state.used).toBe(10)
    expect(examine(c, a.state, 'mesin').state).toBe(a.state)
  })

  it('membuka selokan setelah tahu benda yang dicari', () => {
    const s = newGame(c)
    expect(examine(c, s, 'selokan').state).toBe(s)
    const known = examine(c, s, 'rak').state
    expect(examine(c, known, 'selokan').gained?.id).toBe('pemberat')
  })
})

describe('bertanya', () => {
  it('mengenali pertanyaan bebas, termasuk kata berimbuhan', () => {
    const s = { ...newGame(c), clues: ['faktur-ganda'] }
    const r = ask(c, s, 'darmawan', 'Fakturnya kok bisa dobel?')
    expect(r.state.asked).toEqual(['darmawan/faktur'])
  })

  it('tidak membuka topik yang masih terkunci', () => {
    const r = ask(c, newGame(c), 'darmawan', 'Ada faktur ganda, jelaskan')
    expect(r.state.asked).toEqual([])
    expect(r.state.used).toBe(0)
  })

  it('menggratiskan pengulangan dan obrolan di luar topik', () => {
    const a = ask(c, newGame(c), 'ratna', 'Ibu di mana malam itu?').state
    expect(a.used).toBe(5)
    expect(ask(c, a, 'ratna', 'Ibu di mana malam itu?').state.used).toBe(5)
    expect(ask(c, a, 'ratna', 'Suka warna apa?').state.used).toBe(5)
  })

  it('mengabaikan topik terkunci yang diklaim AI', () => {
    const r = ask(c, newGame(c), 'darmawan', 'x', { topicId: 'faktur', reply: 'Hm.', emotion: 'tenang' })
    expect(r.state.asked).toEqual([])
    expect(r.state.chats.darmawan?.[1]).toMatchObject({ text: 'Hm.', ai: true })
  })
})

describe('menunjukkan bukti', () => {
  it('mematahkan alibi dengan bukti yang tepat', () => {
    const s = { ...newGame(c), clues: ['karcis'] }
    expect(show(c, s, 'darmawan', 'karcis').gained?.id).toBe('saksi-mesin')
  })

  it('menolak bukti yang belum dimiliki', () => {
    const s = newGame(c)
    expect(show(c, s, 'darmawan', 'karcis').state).toBe(s)
  })
})

describe('waktu', () => {
  it('menolak tindakan saat waktu kurang, tetapi berkas tetap bisa diajukan', () => {
    const s = { ...newGame(c), used: c.minutes - 5 }
    expect(examine(c, s, 'mesin').refused).toBe('waktu')
    expect(hint(c, s).refused).toBe('waktu')
    expect(ask(c, s, 'ratna', 'Ibu di mana malam itu?').refused).toBeUndefined()
    expect(accuse(c, s, right).state.verdict).toBeDefined()
  })

  it('tidak pernah negatif', () => expect(timeLeft(c, { ...newGame(c), used: 9999 })).toBe(0))
})

describe('penilaian', () => {
  const s = { ...newGame(c), clues: right.clues }
  it('memberi 100 untuk berkas sempurna dengan waktu cukup', () => expect(judge(c, s, right).total).toBe(100))
  it('memberi nol dan SP3 bila pelakunya salah', () =>
    expect(judge(c, s, { ...right, culprit: 'bagas' })).toMatchObject({ total: 0, rank: 'SP3' }))
  it('memberi P-19 bila motif dan cara salah', () =>
    expect(judge(c, s, { ...right, motive: 'gedung', method: 'racun' }).rank).toBe('P-19'))
  it('tidak memberi P-21 bila motifnya salah, walau nilainya 80', () =>
    expect(judge(c, s, { ...right, motive: 'gedung' })).toMatchObject({ total: 80, rank: 'P-19' }))
  it('tidak memberi P-21 tanpa dua bukti kuat', () =>
    expect(judge(c, s, { ...right, clues: ['karcis'] })).toMatchObject({ total: 90, rank: 'P-19' }))
  it('tidak menghitung bukti ganda atau yang tidak dimiliki', () =>
    expect(judge(c, s, { ...right, clues: ['karcis', 'karcis', 'agenda'] }).parts[3]!.got).toBe(5))
  it('menolak tindakan setelah keputusan', () => {
    const done = accuse(c, s, right).state
    expect(examine(c, done, 'mesin').refused).toBe('selesai')
    expect(accuse(c, done, right).refused).toBe('selesai')
  })
})

describe('petunjuk asisten', () => {
  it('tidak menagih arahan yang sama dua kali atau saat semua sudah ditemukan', () => {
    const once = hint(c, newGame(c)).state
    expect(once.used).toBe(15)
    expect(hint(c, once).state).toMatchObject({ used: 15, hints: once.hints })
    expect(hint(c, { ...newGame(c), clues: c.clues.map((x) => x.id) }).state.used).toBe(0)
  })

  it('selalu membawa pemain sampai semua petunjuk habis', () => {
    expect(nextHint(c, newGame(c))).toContain('Ruang sangrai')
    expect(nextHint(c, { ...newGame(c), clues: c.clues.map((x) => x.id) })).toContain('Semua petunjuk')
  })
})

describe('simpanan', () => {
  it('menerima simpanan sah dan menolak yang rusak', () => {
    expect(isValidSave(c, JSON.parse(JSON.stringify(newGame(c))))).toBe(true)
    for (const bad of [null, {}, { ...newGame(c), clues: ['hantu'] }, { ...newGame(c), caseId: 'lain' }]) expect(isValidSave(c, bad)).toBe(false)
  })
})
