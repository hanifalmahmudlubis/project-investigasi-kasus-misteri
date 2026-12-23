# Game Design Document

> Dokumen ini tidak memuat jawaban kasus. Jawabannya ada di `shared/cases/`.

## Lingkaran permainan

```mermaid
flowchart LR
  A[Periksa lokasi] --> B[Dapat petunjuk]
  B --> C[Tanya tersangka]
  C --> D{Ada yang tidak cocok?}
  D -- ya --> E[Tunjukkan bukti]
  E --> F[Tersangka mengubah cerita]
  F --> B
  D -- belum --> A
  B --> G[Susun berkas perkara]
```

## Waktu

Setiap kasus memberi anggaran menit penyelidikan. Ini waktu di dalam cerita, bukan jam sungguhan, jadi pemain boleh berpikir selama yang ia mau.

| Tindakan | Biaya |
|---|---|
| Memeriksa titik | 10 menit |
| Mendapat jawaban baru | 5 menit |
| Menunjukkan bukti | 10 menit |
| Meminta petunjuk asisten | 15 menit, arahan yang sama gratis |
| Titik terkunci, topik yang sudah dijawab, obrolan di luar topik | Gratis |

Alasan obrolan gratis: di mode bebas, pemain tidak boleh dihukum karena salah memilih kata.

Kalau sisa waktu kurang dari biaya tindakan, tindakan itu tidak bisa dilakukan. Berkas perkara selalu bisa diajukan.

## Petunjuk

Ada empat jenis: barang fisik, dokumen, hasil forensik, dan kesaksian. Teks petunjuk hanya menyatakan fakta. Menarik kesimpulan adalah tugas pemain.

Petunjuk bisa membuka hal lain:
- titik di denah yang sebelumnya belum masuk akal untuk diperiksa
- topik pertanyaan baru
- reaksi khusus saat ditunjukkan ke orang yang tepat

## Tersangka

Setiap tersangka punya:
- **topik awal** yang selalu bisa ditanyakan
- **topik lanjutan** yang terbuka lewat petunjuk
- **titik lemah**, yaitu petunjuk yang membuatnya mengubah cerita
- **rahasia**, termasuk pada orang yang tidak bersalah

Raut wajah pas foto berubah mengikuti emosi jawaban: tenang, gugup, marah, sedih, atau kaget.

## Penilaian

| Bagian | Nilai |
|---|---|
| Pelaku benar | 40 |
| Motif benar | 20 |
| Cara benar | 15 |
| Tiga bukti kuat | 5 per bukti |
| Sisa waktu | sampai 10 |

Motif, cara, bukti, dan sisa waktu hanya dihitung bila pelakunya benar.

| Hasil | Syarat | Arti |
|---|---|---|
| **P-21** | Pelaku, motif, dan cara benar, dengan minimal dua bukti kuat | Berkas lengkap, perkara siap disidangkan |
| **P-19** | Pelaku benar, tetapi syarat P-21 belum terpenuhi | Berkas dikembalikan untuk dilengkapi |
| **SP3** | Pelaku salah | Penyidikan dihentikan |

Istilahnya dipinjam dari hukum acara pidana Indonesia dan dipakai secara longgar untuk permainan.

## Daftar kasus

| Kasus | Tingkat | Tempat | Yang dilatih |
|---|---|---|---|
| Kopi Terakhir di Kota Lama | Mudah | Semarang | Mencocokkan jam dan menemukan kebohongan |
| Naskah Bulan Sabit | Sedang | Surakarta | Mempertanyakan apa yang sebenarnya hilang |
| Sinyal Mati di KM Cakrawala | Sulit | Laut Jawa | Memilih prioritas saat waktu tidak cukup |

## Aturan keadilan

1. Pelaku bisa disimpulkan hanya dari petunjuk yang tersedia.
2. Setiap orang tak bersalah punya petunjuk yang membebaskannya.
3. Pelaku mengatakan setidaknya satu kebohongan yang bisa dipatahkan.
4. Jalur minimum menuju semua bukti kuat memakai paling banyak 70% waktu.

Aturan 4 dan keterjangkauan semua petunjuk diperiksa otomatis oleh `shared/validate.ts`. Aturan 1 sampai 3 diperiksa manusia dengan daftar di [06-PANDUAN-KASUS.md](06-PANDUAN-KASUS.md).
