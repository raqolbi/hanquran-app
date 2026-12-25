# Berkontribusi ke HanQuran

Terima kasih sudah ingin membantu. HanQuran adalah aplikasi untuk membaca, mendengar, dan menghafal Al-Qur'an, dengan urutan prioritas *Memorization First*, *Mobile First*, dan *Offline First*.

## Melaporkan masalah

Buka [Issues](https://github.com/raqolbi/hanquran-app/issues), cari dulu apakah sudah ada, lalu sertakan:

- Langkah untuk mengulang masalahnya
- Hasil yang diharapkan dan yang terjadi
- Perangkat dan browser
- Tangkapan layar bila ada

Salah tulis pada ayat, terjemahan, atau transliterasi: sebutkan surat dan nomor ayatnya. Laporan seperti ini didahulukan.

## Mengusulkan fitur

Buka issue sebelum menulis kode, supaya kita sepakat dulu soal lingkupnya.

| Cocok untuk repo ini | Umumnya tidak diterima |
|----------------------|------------------------|
| Membaca dan mendengar Al-Qur'an | Akun, login, atau sinkronisasi cloud |
| Pengulangan, Ulang Kata, Mode Fokus | Iklan atau pelacakan pengguna |
| Offline, aksesibilitas, performa | Fitur yang wajib memakai internet |
| Bahasa antarmuka dan dokumentasi | Mengubah teks Al-Qur'an di luar sumbernya |

## Menyiapkan proyek

Butuh Node.js 22.

```bash
git clone https://github.com/raqolbi/hanquran-app.git
cd hanquran-app
npm install
npm run dev
```

Rincian, termasuk build Android: [`docs/SETUP.md`](./docs/SETUP.md).

## Sebelum membuka pull request

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

- Satu pull request untuk satu perubahan, dibuat ke branch `main`.
- Tambahkan test untuk logika baru dan untuk bug yang diperbaiki.
- Teks antarmuka ditulis di `messages/id.json` **dan** `messages/en.json`.
- Dokumentasi dan teks UI memakai Bahasa Indonesia; nama kode tetap berbahasa Inggris ([`CLAUDE.md`](./CLAUDE.md)).
- Dependensi baru: perbarui `package-lock.json` dan `pnpm-lock.yaml`.
- Perubahan tampilan: sertakan tangkapan layar lebar 360 px.

## Lisensi

Repo ini memakai [HanQuran Community License v1.0](./LICENSE): gratis untuk penggunaan non-komersial. Penggunaan komersial butuh izin tertulis ([`COMMERCIAL-LICENSE.md`](./COMMERCIAL-LICENSE.md)).

Kontribusi yang diterima bisa ikut dipakai di semua edisi HanQuran, termasuk aplikasi Android dan HanQuran Pro yang berbayar. Dengan membuka pull request, kamu setuju dengan hal ini.
