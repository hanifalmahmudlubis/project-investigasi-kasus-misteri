# Brainstorm

Tanggal: 23 Desember 2026. Dokumen ini mencatat pilihan yang dipertimbangkan sebelum satu baris kode pun ditulis.

## Titik awal

Permintaannya satu kalimat: "game AI Detective, investigasi kasus misteri". Tiga hal harus diputuskan sebelum membangun: pemain berperan sebagai siapa, AI mengerjakan apa, dan bagaimana kasus tetap adil bila ada AI yang bisa mengarang.

## Pemain berperan sebagai siapa?

| Pilihan | Kelebihan | Kekurangan |
|---|---|---|
| **Pemain adalah detektif, AI memerankan tersangka** | Percakapan bebas adalah hal yang paling baik dilakukan AI. Pemain yang berpikir. | AI bisa membocorkan jawaban bila salah rancang. |
| AI adalah detektif, pemain menonton atau membantu | Mudah dibuat. | Pemain pasif. |
| Pemain menulis kejahatan, AI menebak | Unik. | Sulit dinilai, cepat habis. |

Dipilih yang pertama. Kesenangan game detektif ada pada momen "tunggu, itu tidak cocok". Momen itu harus milik pemain.

## AI mengerjakan apa?

| Pilihan | Kelebihan | Kekurangan |
|---|---|---|
| A. AI mengarang kasus dan menjalankannya | Kasus tak terbatas | Alibi berubah di tengah jalan, kasus sering tidak bisa dipecahkan |
| **B. Kasus ditulis tangan, AI hanya menyuarakan** | Fakta konsisten, bisa diuji otomatis, tetap bebas bertanya | Jumlah kasus terbatas |
| C. Tanpa AI, semua pilihan ganda | Murah dan pasti | Bukan game AI |

Dipilih B, dengan C sebagai mode cadangan. Mesin game memegang kebenaran. AI menerima hanya fakta yang sudah boleh diketahui pemain, lalu mengucapkannya dengan gaya tokohnya. Kalau kunci API tidak ada atau AI gagal, jawaban tulisan tangan dipakai dan game tetap utuh.

## Dari mana ketegangannya?

- **Waktu terbatas.** Setiap tindakan memotong menit. Pemain harus memilih.
- **Kebohongan yang bisa dipatahkan.** Tersangka berbohong, dan petunjuk tertentu membongkarnya.
- **Tidak ada tersangka yang bersih.** Setiap orang tak bersalah punya rahasia sendiri, jadi "mencurigakan" tidak sama dengan "bersalah".
- **Berkas dinilai.** Menebak nama saja tidak cukup. Motif, cara, dan tiga bukti ikut dihitung.

## Seperti apa rupanya?

Rupa detektif yang paling umum adalah papan gabus, benang merah, dan film hitam putih. Kasusnya terjadi di Indonesia, jadi dunianya diambil dari meja penyidik di sini:

- stopmap folio warna kuning, merah jambu, dan biru
- pas foto berlatar merah (tahun lahir ganjil) atau biru (tahun lahir genap)
- tanya jawab bernomor seperti Berita Acara Pemeriksaan
- cap tinta ungu, istilah P-21, P-19, dan SP3 sebagai hasil akhir
- sketsa denah olah TKP dengan penanda bernomor

Semua itu dibuat modern dan bergerak: map terbuka, kartu bukti meluncur ke buku catatan, cap menghantam kertas.

## Ide yang ditunda

Pembuat kasus dengan AI, mode dua pemain, suara tersangka, papan peringkat. Alasannya ada di [07-ROADMAP.md](07-ROADMAP.md).

## Risiko yang sudah terlihat

| Risiko | Jawaban |
|---|---|
| AI membocorkan pelaku | AI tidak pernah diberi tahu siapa pelakunya |
| AI mengarang fakta | Buku catatan hanya mencatat teks resmi dari data kasus |
| Biaya API membengkak | Mode tanpa AI, batas panjang pertanyaan, batas permintaan per menit |
| Kasus tidak bisa dipecahkan | Validator otomatis dijalankan untuk setiap kasus |
