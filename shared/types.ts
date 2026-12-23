/** Kontrak data kasus. Semua fakta kasus hidup di sini; AI hanya menyuarakannya. */

export type ClueKind = 'fisik' | 'dokumen' | 'forensik' | 'kesaksian'

export interface Clue {
  id: string
  name: string
  kind: ClueKind
  /** Fakta yang tercatat di buku catatan. Satu sampai tiga kalimat, tanpa kesimpulan. */
  text: string
}

/** Titik yang bisa diperiksa di denah lokasi. */
export interface Spot {
  id: string
  label: string
  /** Posisi penanda di denah. Lebar 0-100, tinggi 0-60. */
  x: number
  y: number
  /** Narasi saat diperiksa. */
  text: string
  /** Petunjuk yang didapat. Kosong berarti titik ini memang buntu. */
  clue?: string
  /** Petunjuk yang harus dimiliki dulu. */
  requires?: string[]
  /** Narasi saat syarat belum terpenuhi (wajib bila `requires` diisi). Tidak memotong waktu. */
  lockedText?: string
}

/** Perabot di denah. Koordinat sama dengan Spot. */
export interface PlanItem {
  label: string
  x: number
  y: number
  w: number
  h: number
  round?: boolean
}

export interface Location {
  id: string
  name: string
  description: string
  plan: PlanItem[]
  spots: Spot[]
}

export type Emotion = 'tenang' | 'gugup' | 'marah' | 'sedih' | 'kaget'

export interface Topic {
  id: string
  /** Pertanyaan siap pakai yang tampil sebagai saran. */
  label: string
  /** Kata kunci huruf kecil untuk mencocokkan pertanyaan bebas di mode tanpa AI. */
  keywords: string[]
  answer: string
  emotion: Emotion
  clue?: string
  requires?: string[]
}

/** Reaksi saat pemain menunjukkan petunjuk tertentu. */
export interface Confrontation {
  shows: string
  answer: string
  emotion: Emotion
  clue?: string
}

export interface PortraitSpec {
  skin: 'terang' | 'sawo' | 'gelap'
  hair: 'pendek' | 'belah' | 'ikal' | 'botak' | 'bob' | 'panjang' | 'sanggul' | 'hijab' | 'peci'
  /** Warna rambut, hijab, atau peci. */
  hairColor: string
  shirt: string
  glasses?: boolean
  mustache?: boolean
  beard?: boolean
}

export interface Suspect {
  id: string
  name: string
  age: number
  role: string
  /** Satu kalimat yang tampil di kartu tersangka. */
  intro: string
  /**
   * Arahan akting untuk AI: gaya bicara dan sikap.
   * JANGAN tulis siapa pelakunya atau rahasia yang belum terbuka.
   */
  persona: string
  portrait: PortraitSpec
  greeting: string
  /** Jawaban saat pertanyaan tidak cocok dengan topik mana pun. */
  deflect: string
  /** Jawaban saat petunjuk yang ditunjukkan tidak relevan. */
  shrug: string
  topics: Topic[]
  confrontations: Confrontation[]
}

export interface Option {
  id: string
  label: string
}

export interface Solution {
  culprit: string
  motive: string
  method: string
  /** Petunjuk yang dihitung sebagai bukti kuat. Pemain memilih tiga. */
  keyClues: string[]
  /** Rekonstruksi kejadian, satu paragraf per elemen. */
  epilogue: string[]
}

export interface Case {
  id: string
  title: string
  tagline: string
  difficulty: 'Mudah' | 'Sedang' | 'Sulit'
  place: string
  /** Warna stopmap kasus. */
  color: 'kuning' | 'merah' | 'biru'
  victim: string
  briefing: string[]
  /** Anggaran waktu penyelidikan dalam menit. */
  minutes: number
  clues: Clue[]
  locations: Location[]
  suspects: Suspect[]
  motives: Option[]
  methods: Option[]
  solution: Solution
}
