# Desain Visual dan Interaksi

Arah: **meja penyidik Indonesia yang modern dan hidup.** Permukaannya hijau tua seperti dinding kantor pemerintah, bendanya stopmap, pas foto, dan kertas berita acara. Bentuknya disederhanakan dan digerakkan, bukan dibuat tiruan foto.

Dasar pemilihan: basis data `ui-ux-pro-max` untuk kategori "Card & Board Game" menyarankan hijau meja dengan aksen emas di atas latar gelap. Saran itu dipakai karena cocok dengan dunia game ini. Saran umumnya untuk "detective game" (biru, minimalis, gaya halaman promosi) ditolak karena tidak bercerita apa pun tentang kasus.

## Warna

| Token | Hex | Dipakai untuk |
|---|---|---|
| `--tembok` | `#12362F` | Latar utama |
| `--tembok-terang` | `#1D4D43` | Bilah atas, panel di atas latar |
| `--mint` | `#D3E7DC` | Teks sekunder di latar gelap |
| `--kertas` | `#FAFCFA` | Lembar kerja |
| `--tinta` | `#16262B` | Teks di kertas |
| `--stop-kuning` | `#F5C842` | Kasus kuning, tombol utama |
| `--stop-merah` | `#F39AAC` | Kasus merah jambu |
| `--stop-biru` | `#86C3EC` | Kasus biru |
| `--cap` | `#5A3A9E` | Cap, tautan, fokus di kertas |
| `--pena` | `#B3261E` | Waktu menipis, kesalahan |

Warna stopmap mengikuti kasus yang dibuka, jadi pemain selalu tahu sedang memegang berkas yang mana. Warna tidak pernah menjadi satu-satunya penanda: selalu ada teks atau bentuk.

## Huruf

| Peran | Huruf | Catatan |
|---|---|---|
| Judul kasus, kutipan, isi laporan | Besley | Slab bergaya surat dinas |
| Antarmuka dan dialog | Archivo | Sumbu lebarnya dipakai untuk angka waktu dan cap |

Keduanya dipasang dari paket npm, jadi game tidak memanggil server huruf pihak ketiga. Ukuran dasar 16 px, tinggi baris 1,55, panjang baris paling banyak 68 karakter.

## Tata letak

```
Meja (pilih kasus)
+--------------------------------------------------+
| AI Detective                                     |
| Tiga berkas menunggu di mejamu.                  |
|   ____         ____         ____                 |
|  /kuning\__   /merah \__   /biru  \__            |
|  | Kopi    |  | Naskah  |  | Sinyal  |           |
|  | Terakhir|  | Bulan S.|  | Mati    |           |
|  +---------+  +---------+  +---------+           |
+--------------------------------------------------+

Penyelidikan (desktop)
+--------------------------------------------------+
| Kasus            Sisa waktu [=====   ]  Petunjuk |
+---------------------------------+----------------+
| [Lokasi][Tersangka][Berkas]     | Buku catatan   |
| +-----------------------------+ |  kartu bukti   |
| | denah / interogasi / berkas | |  kartu bukti   |
| +-----------------------------+ |  kartu bukti   |
+---------------------------------+----------------+
```

Di ponsel, buku catatan menjadi tab keempat dan navigasi pindah ke bawah layar.

## Gerak

Gerak dipakai untuk menunjukkan akibat tindakan. Satu momen besar per layar, sisanya kecil.

| Momen | Gerak | Durasi |
|---|---|---|
| Layar meja terbuka | Tiga stopmap jatuh ke meja berurutan, sedikit miring | 500 ms, jeda 90 ms |
| Kursor di stopmap | Sampul membuka beberapa derajat, kertas di dalam naik | pegas |
| Membuka kasus | Stopmap membesar menjadi lembar kerja | 450 ms |
| Titik diperiksa | Penanda berdenyut sekali, lalu berganti tanda selesai | 250 ms |
| Petunjuk baru | Kartu muncul di kanan bawah (di ponsel dari atas), lalu masuk ke buku catatan | pegas |
| Tersangka menjawab | Teks terketik; bisa dilewati dengan klik | 14 ms per huruf |
| Kebohongan patah | Pas foto berguncang dan rautnya berubah | 400 ms |
| Waktu berkurang | Bilah menyusut dan angka berputar | 400 ms |
| Keputusan akhir | Cap menghantam kertas, kertas bergetar | 350 ms |

Bila sistem pemain meminta gerak dikurangi, semua perpindahan diganti dengan perubahan langsung dan teks tampil sekaligus.

## Komponen khas

- **Stopmap.** Tab di kiri atas, isian tercetak (Perkara, Tempat, Tingkat).
- **Pas foto.** SVG yang disusun dari data. Latar merah untuk tahun lahir ganjil, biru untuk genap. Alis dan mulut berubah menurut emosi.
- **Denah.** SVG dari data kasus. Penandanya tombol sungguhan, bukan gambar.
- **Berita acara.** Tanya jawab bernomor, bukan gelembung obrolan.
- **Cap.** P-21, P-19, SP3.

## Aksesibilitas

- Kontras teks minimal 4,5:1 di semua latar.
- Sasaran sentuh minimal 44 x 44 px.
- Tab, dialog, dan penanda denah bisa dipakai dengan keyboard; fokus kembali ke tombol asal saat dialog ditutup.
- Petunjuk baru dan jawaban tersangka diumumkan lewat live region.
- Jawaban dari AI diberi label.

## Nada tulisan

Kalimat pendek dan konkret. Tombol menyebut apa yang terjadi: "Tunjukkan bukti", "Ajukan berkas". Pesan gagal menjelaskan apa yang terjadi dan apa yang bisa dilakukan.
