# PRD: AI Detective, Investigasi Kasus Misteri

| | |
|---|---|
| Versi | 1.0 (rilis awal, 0.1.0) |
| Tanggal | 23 Desember 2026 |
| Platform | Web, desktop dan ponsel |
| Bahasa | Indonesia |

## 1. Ringkasan

AI Detective adalah game web untuk satu pemain. Pemain menjadi penyidik yang memeriksa lokasi, menginterogasi tersangka dengan pertanyaan bebas, mematahkan kebohongan dengan bukti, lalu menyusun berkas perkara. Tersangka diperankan AI, sedangkan fakta kasus dikunci oleh mesin game.

## 2. Masalah

Game detektif biasanya membatasi pemain pada pilihan dialog, sehingga jawabannya bisa ditebak dari menunya. Chatbot bebas memberi keleluasaan bertanya, tetapi faktanya berubah-ubah dan misterinya sering tidak punya jawaban. Game berbahasa Indonesia dengan latar Indonesia juga masih sedikit.

## 3. Tujuan

1. Pemain bisa bertanya dengan kalimatnya sendiri dan mendapat jawaban yang sesuai tokoh.
2. Setiap kasus selalu bisa dipecahkan dari petunjuk yang ada.
3. Satu kasus selesai dalam 15 sampai 30 menit.
4. Game bisa dimainkan utuh tanpa kunci API.

### Bukan tujuan rilis awal

Akun pengguna, multipemain, kasus buatan AI, pembayaran, dan aplikasi toko.

### Yang membuat game ini gagal

- AI menyebut pelaku saat dibujuk.
- Pemain merasa kalah karena keberuntungan.
- Pemain menang hanya dengan mengeklik semuanya.

## 4. Pemain sasaran

| Pemain | Kebutuhan |
|---|---|
| Penggemar misteri, 16 sampai 35 tahun | Kasus yang adil dan rapat |
| Pemain santai di ponsel | Sesi pendek, bisa dilanjutkan nanti |
| Orang yang penasaran dengan AI | Percakapan yang terasa hidup |

## 5. Alur utama

1. Pilih stopmap kasus di meja.
2. Baca laporan awal.
3. Periksa lokasi dan kumpulkan petunjuk.
4. Interogasi tersangka, tunjukkan bukti untuk mematahkan kebohongan.
5. Susun berkas: pelaku, motif, cara, tiga bukti.
6. Terima keputusan kejaksaan dan rekonstruksi kejadian.

## 6. Kebutuhan fungsional

| ID | Kebutuhan | Prioritas | Kriteria diterima |
|---|---|---|---|
| F1 | Daftar kasus | Wajib | Tiga kasus tampil dengan tingkat kesulitan, tempat, dan hasil terakhir |
| F2 | Pemeriksaan lokasi | Wajib | Penanda di denah bisa diklik dan dicapai dengan keyboard; titik terkunci menjelaskan alasannya tanpa memotong waktu |
| F3 | Interogasi bebas | Wajib | Pertanyaan ketikan dijawab AI bila aktif, atau jawaban tertulis bila tidak |
| F4 | Tunjukkan bukti | Wajib | Bukti yang tepat memicu reaksi khusus dan petunjuk baru |
| F5 | Buku catatan | Wajib | Semua petunjuk tercatat otomatis dengan teks resmi |
| F6 | Waktu penyelidikan | Wajib | Tiap tindakan memotong menit; saat habis, tindakan berbayar ditolak dan pemain diarahkan menyusun berkas perkara |
| F7 | Petunjuk asisten | Wajib | Memberi satu arahan yang relevan dengan harga 15 menit; arahan yang sama tidak ditagih dua kali |
| F8 | Berkas perkara | Wajib | Nilai 0 sampai 100 dengan rincian per bagian |
| F9 | Simpan otomatis | Wajib | Muat ulang halaman tidak menghilangkan kemajuan |
| F10 | Penanda AI | Wajib | Pemain tahu apakah jawaban berasal dari AI atau naskah |

## 7. Kebutuhan nonfungsional

- **Keamanan:** kunci API hanya di server. Server lokal secara bawaan hanya mendengar di 127.0.0.1.
- **Ketahanan:** kegagalan AI tidak pernah menghentikan permainan.
- **Aksesibilitas:** kontras teks minimal 4,5:1, fokus terlihat, bisa dimainkan dengan keyboard, menghormati `prefers-reduced-motion`.
- **Responsif:** nyaman dari lebar 360 px.
- **Privasi:** kemajuan disimpan di peramban pemain. Pertanyaan pemain dikirim ke API Claude hanya bila mode AI aktif.

## 8. Ukuran keberhasilan

Belum ada data pemain. Angka berikut adalah target awal untuk uji main, bukan hasil pengukuran.

| Ukuran | Target |
|---|---|
| Pemain menyelesaikan kasus pertama | 60% |
| Pelaku benar pada percobaan pertama, kasus Mudah | 60 sampai 75% |
| Pelaku benar pada percobaan pertama, kasus Sulit | 25 sampai 40% |
| AI menyebut pelaku sebelum waktunya | 0 dalam 100 percobaan bujukan |

## 9. Ketergantungan dan asumsi

- Mode AI membutuhkan akun Claude API dan biayanya ditanggung pemilik kunci.
- Kode kasus ikut terkirim ke peramban, jadi pemain yang membuka kode sumber bisa melihat jawabannya. Untuk game satu pemain hal ini diterima.
