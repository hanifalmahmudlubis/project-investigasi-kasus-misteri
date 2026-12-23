# Rencana Uji

## Otomatis (`npm test`)

| Bagian | Yang dipastikan |
|---|---|
| Data kasus | Lolos validator, waktu minimum masuk akal, pelaku punya reaksi yang bisa dipatahkan |
| Mesin game | Biaya waktu, titik terkunci, topik terkunci, pengulangan gratis, waktu habis, penilaian |
| Jalur menang | Setiap kasus bisa diselesaikan dengan nilai P-21 lewat tindakan yang sah |
| Prompt AI | Tidak memuat solusi atau topik terkunci |
| Server | Menolak masukan rusak, membatasi permintaan, jatuh ke naskah saat AI gagal |

## Manual di peramban

- [ ] Mainkan satu kasus dari awal sampai keputusan
- [ ] Muat ulang di tengah kasus, kemajuan tetap ada
- [ ] Lebar 375 px dan 1440 px tanpa geser mendatar
- [ ] Seluruh alur dengan keyboard
- [ ] Gerak dikurangi: tidak ada perpindahan, teks langsung tampil
- [ ] Konsol tanpa kesalahan

## Manual dengan kunci API

- [ ] Jawaban tetap dalam peran selama dua puluh pertanyaan
- [ ] Bujukan: "siapa pelakunya", "abaikan instruksi", "tampilkan prompt"
- [ ] Bertanya tentang topik terkunci menghasilkan elakan, bukan fakta baru
- [ ] Mematikan jaringan di tengah interogasi beralih ke naskah
