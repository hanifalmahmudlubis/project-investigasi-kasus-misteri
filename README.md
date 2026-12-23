# AI Detective: Investigasi Kasus Misteri

Game detektif berbahasa Indonesia di peramban. Kamu memeriksa lokasi, menginterogasi tersangka dengan kalimatmu sendiri, mematahkan kebohongan dengan bukti, lalu menyusun berkas perkara. Tersangkanya diperankan AI, tetapi fakta kasusnya dikunci mesin game, jadi misterinya selalu adil.

![Meja penyidik dengan tiga stopmap kasus](docs/gambar/meja.jpg)

![Menginterogasi tersangka dan menunjukkan bukti](docs/gambar/interogasi.jpg)

## Kasus

| Kasus | Tingkat | Tempat |
|---|---|---|
| Kopi Terakhir di Kota Lama | Mudah | Semarang |
| Naskah Bulan Sabit | Sedang | Surakarta |
| Sinyal Mati di KM Cakrawala | Sulit | Laut Jawa |

## Menjalankan

Butuh Node.js 20.19 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:5173. Tanpa pengaturan apa pun, game berjalan dalam **mode naskah** dan semua kasus bisa diselesaikan.

### Mengaktifkan AI

Salin `.env.example` menjadi `.env`, lalu pilih salah satu:

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

- Masuk lewat `ant auth login`: isi `AI_MODE=on`.
- Memakai kunci API: isi `ANTHROPIC_API_KEY`.

Jalankan ulang `npm run dev`. Setiap pertanyaan yang diketik memanggil Claude API dan ditagihkan ke akunmu. Pertanyaan siap pakai tidak memanggil API.

### Versi produksi

```bash
npm run build
npm start
```

Game tersedia di http://127.0.0.1:8787.

## Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm test` | Uji mesin game, data kasus, prompt, dan server |
| `npm run typecheck` | Pemeriksaan tipe |
| `npm run build` | Membuat versi produksi |

## Dokumen

| Dokumen | Isi |
|---|---|
| [Brainstorm](docs/00-BRAINSTORM.md) | Pilihan yang dipertimbangkan dan alasannya |
| [PRD](docs/01-PRD.md) | Kebutuhan produk dan kriteria diterima |
| [Game design](docs/02-GDD.md) | Aturan main, waktu, dan penilaian |
| [Desain](docs/03-DESIGN.md) | Warna, huruf, tata letak, dan gerak |
| [Arsitektur](docs/04-ARSITEKTUR.md) | Susunan kode dan alur data |
| [Rancangan AI](docs/05-AI-DESIGN.md) | Prompt, pagar pengaman, dan biaya |
| [Panduan kasus](docs/06-PANDUAN-KASUS.md) | Cara menulis kasus baru |
| [Roadmap](docs/07-ROADMAP.md) | Rencana berikutnya |
| [Rencana uji](docs/08-RENCANA-UJI.md) | Uji otomatis dan manual |
| [Berkontribusi](CONTRIBUTING.md) | Cara ikut mengembangkan |

> Berkas di `shared/cases/` memuat jawaban semua kasus. Jangan dibuka kalau mau bermain.

Semua tokoh, lembaga, dan kejadian di dalam game ini fiktif.
