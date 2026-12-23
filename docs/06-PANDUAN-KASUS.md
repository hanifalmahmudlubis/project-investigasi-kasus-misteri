# Panduan Menulis Kasus

Satu kasus adalah satu berkas TypeScript di `shared/cases/`. Contoh paling mudah diikuti: `kopi-terakhir.ts`.

## Urutan menulis

1. **Tulis kejadian sebenarnya** dari menit ke menit, termasuk gerak orang yang tidak bersalah.
2. **Pilih satu kesalahan pelaku**: sesuatu yang ia katakan padahal hanya pelaku yang bisa tahu, atau alibi yang dipatahkan benda.
3. **Beri setiap orang tak bersalah sebuah rahasia** dan satu petunjuk yang membebaskannya.
4. **Pecah kejadian menjadi petunjuk.** Tulis fakta, bukan kesimpulan.
5. **Pasang petunjuk** di titik denah, topik, dan reaksi.
6. **Tulis pilihan motif dan cara.** Setiap pilihan salah harus sempat terasa masuk akal.
7. **Tulis epilog** yang menjelaskan setiap petunjuk penting.

## Fakta, bukan kesimpulan

| Kurang tepat | Lebih tepat |
|---|---|
| Darmawan berbohong soal alibinya | Karcis parkir pukul 20.50 untuk mobil berpelat H 8417 DS |
| Ini jelas bukan perampokan | Kunci laci utuh dan terbuka dengan anak kunci |

## Persona

`persona` dikirim ke AI. Isinya gaya bicara dan sikap saja. Jangan menulis "ia pelakunya", "ia menyembunyikan sesuatu", atau rahasia apa pun.

## Mendaftarkan kasus

Tambahkan ke larik `cases` di `shared/cases/index.ts`, lalu jalankan:

```
npm test
```

Validator memeriksa rujukan yang salah, petunjuk yang tidak bisa didapat, titik yang bertumpuk atau keluar denah, dan kecukupan waktu.

## Daftar periksa manusia

- [ ] Pelaku bisa disimpulkan tanpa menebak
- [ ] Setiap orang tak bersalah punya petunjuk yang membebaskannya
- [ ] Semua jam cocok satu sama lain
- [ ] Tidak ada nama orang atau lembaga sungguhan
- [ ] Pelaku tidak ditunjukkan lewat suku, agama, atau penampilan
- [ ] Tidak ada rincian yang bisa dipakai untuk mencelakai orang
