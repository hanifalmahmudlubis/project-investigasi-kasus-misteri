# Arsitektur

## Gambaran

```mermaid
flowchart TB
  subgraph Peramban
    UI[React UI]
    ENG[Mesin game<br/>shared/engine.ts]
    LS[(localStorage)]
  end
  subgraph Server Node
    API[Express<br/>/api/status, /api/interogasi]
    PR[Penyusun prompt<br/>server/prompt.ts]
  end
  CASE[[Data kasus<br/>shared/cases]]
  CL[Claude API]

  UI --> ENG
  ENG --> LS
  ENG --> CASE
  UI -- pertanyaan bebas --> API
  API --> PR
  PR --> CASE
  API --> CL
```

## Bagian

| Folder | Isi | Aturan |
|---|---|---|
| `shared/` | Tipe, mesin game, validator, data kasus | Tanpa React, tanpa jaringan, fungsi murni |
| `server/` | Express dan panggilan ke Claude | Satu-satunya tempat yang menyentuh kunci API |
| `src/` | Antarmuka React | Tidak menghitung aturan game sendiri |
| `tests/` | Uji mesin, kasus, dan server | Tidak memanggil API sungguhan |

## Keadaan permainan

```ts
interface GameState {
  caseId: string
  used: number          // menit terpakai
  clues: string[]       // urut waktu didapat
  examined: string[]    // titik
  asked: string[]       // "tersangka/topik"
  shown: string[]       // "tersangka/petunjuk"
  chats: Record<string, ChatLine[]>
  hints: string[]
  verdict?: Verdict
}
```

Setiap tindakan adalah fungsi murni yang menerima keadaan lama dan mengembalikan keadaan baru beserta apa yang terjadi. Karena itu seluruh permainan bisa diuji tanpa peramban.

## Alur satu pertanyaan bebas

```mermaid
sequenceDiagram
  participant P as Pemain
  participant UI
  participant S as Server
  participant C as Claude
  participant E as Mesin game
  P->>UI: "Kenapa ada dua faktur?"
  alt AI aktif
    UI->>S: pertanyaan + petunjuk yang dimiliki
    S->>S: pilih topik yang sudah terbuka saja
    S->>C: persona + topik terbuka + riwayat
    C-->>S: topik, jawaban, emosi
    S->>S: periksa topik termasuk yang terbuka
    S-->>UI: hasil
  else AI mati atau gagal
    UI->>E: cocokkan kata kunci
  end
  UI->>E: catat topik, potong waktu, beri petunjuk
  E-->>UI: keadaan baru
```

## Keputusan

| Keputusan | Alasan | Konsekuensi |
|---|---|---|
| Kasus ditulis tangan sebagai TypeScript | Diperiksa kompilator dan validator | Menambah kasus butuh rilis |
| Mesin berjalan di peramban | Bisa dimainkan tanpa server AI | Jawaban bisa dibaca dari kode sumber |
| Server tidak menyimpan sesi | Mudah dijalankan di mana saja | Peramban mengirim riwayat tiap kali |
| Tanpa basis data | Rilis awal satu pemain | Kemajuan tidak pindah antarperangkat |
| Animasi dengan Motion | Cocok dengan React, mendukung animasi keluar dan tata letak | Menambah ukuran berkas |

## Keamanan

- Kunci API dibaca SDK dari lingkungan server dan tidak pernah dikirim ke peramban.
- Server mendengar di `127.0.0.1` kecuali `HOST` diubah.
- Badan permintaan dibatasi 32 KB, pertanyaan 300 karakter, riwayat 12 baris terakhir.
- Dua puluh permintaan AI per menit untuk setiap alamat. Penghitungnya di memori, jadi pemasangan publik sebaiknya menambahkan pembatas di proksi dan batas belanja di akun API.
