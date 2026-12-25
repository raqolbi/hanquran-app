# 66 — Spesifikasi Rilis 0.7.0

**Tanggal:** 25 Desember 2026
**Status:** Dirilis 26 Desember 2026 — diuji di Android 10, iPhone belum
**Konsisten dengan:** `docs/08` (wireframe), `docs/09` (design system), `docs/10` (high-fidelity), `docs/12` (komponen)
**Mengubah:** `docs/34` (Gerbang Threads menjadi kartu yang bisa ditutup)
**Penomoran:** nomor 40–65 sengaja dilewati karena dipakai dokumen lain di luar repo ini

---

## 1. Ringkasan

| # | Isi rilis | Prioritas |
|---|-----------|-----------|
| A | Lompat ke ayat dan juz | P0 |
| B | Sakelar Mode Murotal di pemutar | P0 |
| C | Salin dan bagikan ayat | P0 |
| D | Gerbang Threads diganti kartu yang bisa ditutup | P0 |
| E | Info aplikasi Android HanQuran dan HanQuran Pro | P1 |
| F | `CONTRIBUTING.md`, README, dan `RELEASE.md` diperbarui | P1 |

Menyusul setelah 0.7.0: mode gelap, lanjutkan audio dari posisi terakhir, dan penanda ayat.

---

## 2. A — Lompat ke Ayat dan Juz

### 2.1 Masalah

Al-Baqarah punya 286 ayat dan hanya bisa dicapai dengan menggulir. Batas juz juga belum tampil di mana pun.

### 2.2 Di halaman surat

Nama surat dan nomor ayat di `SurahCompactBar`, serta tombol baru **Ke ayat** di header penuh, membuka lembar bawah:

```text
┌─────────────────────────────────────┐
│ Ke ayat                             │
│ Al-Baqarah · 1–286                  │
│ ┌─────────────────────────────────┐ │
│ │ 255                             │ │  ← papan angka
│ └─────────────────────────────────┘ │
│ Juz 3 mulai di ayat 253           › │  ← bila ada awal juz di surat ini
│ [ Batal ]            [ Buka ayat ]  │
└─────────────────────────────────────┘
```

| Kondisi | Perilaku |
|---------|----------|
| Angka valid | Ayat menjadi aktif, layar pindah ke ayat itu, posisi baca tersimpan |
| Audio sedang diputar | Audio dijeda, sama dengan mengetuk kartu ayat lain |
| Ayat yang dibuka adalah ayat aktif | Hanya menggulir, audio tidak dijeda |
| Kosong atau di luar rentang | Tombol **Buka ayat** nonaktif, tampil "Isi angka 1 sampai 286" |

### 2.3 Di Beranda

- `FilterChips` mendapat pilihan ketiga: **Semua · Favorit · Juz**.
- Pilihan **Juz** menampilkan 30 baris, misalnya "Juz 30 · mulai An-Naba' ayat 1". Ketuk untuk membuka surat di ayat itu.
- Kolom cari mengenali rujukan dan menampilkan satu baris **Buka …** di atas hasil biasa:

| Ketikan | Hasil |
|---------|-------|
| `2:255` | Buka Al-Baqarah ayat 255 |
| `baqarah 255` | Buka Al-Baqarah ayat 255 |
| `juz 30` | Buka Juz 30 |
| `2:999` | Tidak ada baris **Buka**, hasil biasa tetap tampil |

### 2.4 Data

`lib/quran-meta/juz-starts.ts` berisi ayat pertama 30 juz dari Tanzil Quran Metadata 1.0 (CC BY 3.0). **Wajib atribusi** di layar Tentang (`data/about-credits.ts`, id `quranMetadata`).

---

## 3. B — Sakelar Mode Murotal di Pemutar

Tombol ikon di baris progres `AudioPlayer`, di sebelah kecepatan putar. Baris transport sudah penuh di layar 360 px. Sakelar di Pengaturan tetap ada dan selalu sama nilainya.

| Keadaan | Tampilan | Pembaca layar |
|---------|----------|---------------|
| Mati | Ikon `ListMusic`, garis netral | "Mode Murotal", `aria-pressed="false"` |
| Nyala | Latar `bg-emerald-50`, ikon `text-primary` | "Mode Murotal", `aria-pressed="true"` |

Pesan singkat saat diketuk, karena ikon saja sulit dikenali:

| Keadaan | Pesan |
|---------|-------|
| Dinyalakan | "Mode Murotal nyala. Tilawah lanjut ke ayat dan surat berikutnya." |
| Dinyalakan, pengulangan tanpa batas aktif | "Mode Murotal nyala, tetapi pengulangan tanpa batas masih aktif, jadi ayat belum berpindah." |
| Dimatikan | "Mode Murotal mati." |

Area sentuh 44 × 44 px walau ikonnya kecil. Perilaku pemutaran tidak berubah (`docs/29`).

---

## 4. C — Salin dan Bagikan Ayat

Dua tombol ikon, **Salin** dan **Bagikan**, tampil di kanan atas kartu ayat **yang aktif** saja, supaya layar baca tetap tenang. Keduanya langsung terlihat tanpa menu, jadi cukup satu ketukan.

Format teks:

```text
ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ …

Terjemahan ayat dalam bahasa yang dipilih

QS. Al-Baqarah: 255
https://<domain>/surah/2?ayah=255
```

- Teks Arab dan terjemahan disalin utuh dari dataset, tanpa dipotong atau diubah.
- Terjemahan selalu ikut, walau sedang disembunyikan di layar.
- Transliterasi tidak ikut, supaya teks tidak terlalu panjang.

| Lingkungan | Bagikan | Salin |
|------------|---------|-------|
| Web yang mendukung `navigator.share` | Menu bagikan bawaan HP | Clipboard browser |
| Web lain (umumnya desktop) | Tombol disembunyikan | Clipboard browser |
| APK | `@capacitor/share` | `@capacitor/clipboard` |

Alamat tautan memakai `window.location.origin` di web dan `NEXT_PUBLIC_SITE_URL` di APK. Bila variabel itu kosong di APK, baris tautan dihilangkan. Jangan memakai `SITE_URL` dari komponen klien, karena sebagian sumbernya hanya ada di server.

---

## 5. D — Ajakan Threads

### 5.1 Perubahan

Overlay wajib saat pertama kali membuka aplikasi **dihapus**. Pengguna baru langsung melihat Beranda. Gantinya kartu kecil di Beranda:

```text
┌─────────────────────────────────────┐
│ Ikuti kabar HanQuran             ✕  │
│ Info fitur baru di Threads @qolcore │
│ Buka Threads ›                      │
└─────────────────────────────────────┘
```

- Hilang permanen setelah dibuka atau ditutup.
- Pengguna yang sudah melewati gerbang lama tidak melihatnya. Kunci `hanquran:threads-gate-completed` tetap dibaca.
- `APP_AUTHOR_THREADS_URL` kosong → kartu tidak tampil.

### 5.2 Yang dibersihkan

`ThreadsGate`, penundaan 5 detik, skrip pra-paint di `app/layout.tsx`, aturan CSS terkait, dan test-nya. `docs/34` diberi status "Digantikan `docs/66` §5".

---

## 6. E — Info Aplikasi Android dan HanQuran Pro

### 6.1 Prinsip

1. **Tawarkan aplikasinya, bukan hanya Pro.** Aplikasi Android HanQuran gratis diunduh; Pro adalah tambahan opsional.
2. **Tidak pernah mengganggu hafalan.** Tidak ada promosi di halaman surat, Mode Fokus, pemutar audio, layar kunci, atau notifikasi.
3. **Tidak ada popup, hitung mundur, atau lencana "terbatas".**
4. **Tidak ada fitur yang dikunci** atau tombol yang ternyata berbayar di versi open source.
5. **Harga tidak ditulis di aplikasi.** Harga bisa berubah; halaman produk yang jadi acuan.

### 6.2 Penempatan

| Tempat | Bentuk | Kapan |
|--------|--------|-------|
| Pengaturan, di atas **Tentang HanQuran** | Satu baris "Aplikasi Android HanQuran" | Selalu |
| Footer Beranda | Satu tautan teks "Aplikasi Android" | Selalu |
| Beranda | Kartu yang bisa ditutup | Hanya di Android, mulai hari pemakaian ke-3 |
| README | Bagian pendek dengan tautan | Selalu |

Isi kartu Beranda:

```text
┌─────────────────────────────────────┐
│ HanQuran untuk Android           ✕  │
│ Gratis diunduh. Ada rencana hafalan,│
│ tes, dan jadwal murajaah untuk      │
│ Juz 30. Pro membuka semua juz,      │
│ sekali bayar.                       │
│ Lihat aplikasinya ›                 │
└─────────────────────────────────────┘
```

- Ditutup atau dibuka → tidak tampil lagi selamanya di perangkat itu.
- Tidak tampil di iPhone, iPad, dan desktop, karena aplikasinya hanya untuk Android. Baris di Pengaturan tetap menyebut "Android".
- Tautan: `https://store.qolcore.com/p/?s=hanquran`, dibuka di tab baru.

### 6.3 Paling banyak satu ajakan di Beranda

Beranda bisa punya tiga ajakan: pasang PWA, aplikasi Android, dan Threads. Hanya **satu** yang boleh tampil dalam satu waktu.

| Urutan | Ajakan | Syarat |
|--------|--------|--------|
| 1 | Pasang PWA (`InstallBanner`) | Aturan yang ada sekarang |
| 2 | Aplikasi Android | Hari pemakaian ≥ 3, perangkat Android |
| 3 | Threads | Hari pemakaian ≥ 7 |

"Hari pemakaian" adalah jumlah tanggal berbeda saat Beranda dibuka, dihitung di `localStorage` dan tidak dikirim ke mana pun. Setelah satu ajakan ditutup, ajakan lain baru boleh tampil di tanggal berikutnya. Ajakan selain pasang PWA menunggu 1,5 detik, supaya browser sempat menawarkan pemasangan lebih dulu.

### 6.4 Konfigurasi

| Env | Bawaan | Kosong atau `-` |
|-----|--------|-----------------|
| `NEXT_PUBLIC_ANDROID_APP_URL` | URL produk di §6.2 | Semua info aplikasi Android hilang |

Pola ini sama dengan `QOLCORE_URL` di `lib/app-about.ts`. Pembuat fork bisa mematikannya tanpa mengubah kode.

---

## 7. F — Dokumentasi

- `CONTRIBUTING.md`: cara menjalankan proyek, `typecheck`, `lint`, `test`, bahasa dokumen, dan lingkup fitur yang diterima.
- README: jumlah tes, status versi, dan bagian aplikasi Android.
- `RELEASE.md`: catatan 0.7.0; bagian 0.6.0 diberi tanggal sebenarnya.
- `version` di `package.json` menjadi `0.7.0` dan tag `v0.7.0`.

---

## 8. Komponen dan Berkas

| Berkas | Jenis |
|--------|-------|
| `lib/quran-meta/juz-starts.ts` | [NEW] data |
| `lib/verse-reference.ts` | [NEW] membaca `2:255`, `baqarah 255`, `juz 30` |
| `components/jump-to-ayah-sheet.tsx` | [NEW] |
| `components/juz-list.tsx`, `components/verse-link-row.tsx` | [NEW] |
| `components/murotal-toggle.tsx` | [NEW] |
| `lib/share-ayah.ts`, `components/ayah-share-actions.tsx` | [NEW] |
| `lib/home-invites.ts`, `components/home-invites.tsx` | [NEW] pemilih satu ajakan (§6.3) |
| `components/filter-chips.tsx`, `components/home-client.tsx` | [UPDATE] |
| `components/surah-compact-bar.tsx`, `components/surah-detail-header.tsx`, `components/surah-detail-client.tsx` | [UPDATE] |
| `components/audio-player.tsx`, `components/ayah-card.tsx` | [UPDATE] |
| `components/home-footer.tsx`, `app/settings/page.tsx`, `lib/app-about.ts` | [UPDATE] |
| `components/shared/install-banner.tsx`, `lib/threads-gate.ts` | [UPDATE] |
| `components/shared/threads-gate.tsx`, `hooks/use-threads-gate.ts` | [REMOVE] |

Semua label ditambahkan di `messages/id.json` dan `messages/en.json`.

---

## 9. Task

| ID | Task | Prioritas |
|----|------|-----------|
| P16-1 | Data juz, atribusi, dan pembaca rujukan ayat + test | P0 |
| P16-2 | Lembar **Ke ayat** di halaman surat | P0 |
| P16-3 | Filter Juz dan baris **Buka** di pencarian | P0 |
| P16-4 | Sakelar Mode Murotal di pemutar | P0 |
| P16-5 | Salin dan bagikan ayat, web dan APK | P0 |
| P16-6 | Hapus Gerbang Threads, pemilih ajakan, kartu Threads | P0 |
| P16-7 | Info aplikasi Android di tiga tempat | P1 |
| P16-8 | `CONTRIBUTING.md`, README, `RELEASE.md` | P1 |
| P16-9 | Uji §10 di HP, naikkan versi, tag `v0.7.0` | P0 |

---

## 10. Kriteria Uji

1. Dari Al-Baqarah ayat 1, membuka ayat 255 cukup dengan tiga langkah: buka lembar, ketik, tekan **Buka ayat**.
2. `2:255`, `baqarah 255`, dan `juz 30` membuka tempat yang benar; `2:999` tidak menawarkan apa pun.
3. Lompat ayat bekerja saat offline.
4. Baris progres tetap rapi di lebar 360 px dengan sakelar Murotal.
5. Sakelar di pemutar dan di Pengaturan selalu bernilai sama.
6. Teks yang disalin sama persis dengan dataset, dan tautannya membuka ayat yang benar.
7. Bagikan dan Salin bekerja di APK.
8. Pengguna baru langsung melihat Beranda, tanpa overlay.
9. Beranda tidak pernah menampilkan dua ajakan sekaligus.
10. Tidak ada promosi di halaman surat dan Mode Fokus.
11. Kartu aplikasi Android tidak tampil di iPhone dan desktop, dan tidak kembali setelah ditutup.
12. `NEXT_PUBLIC_ANDROID_APP_URL=-` menghilangkan semua info aplikasi Android.
13. Tombol Back menutup lembar **Ke ayat** lebih dulu.
14. Lama yang belum teruji: Ulang Kata dan audio offline di iPhone dan APK (`docs/18` P14-4, P15-12).

### 10.1 Hasil uji 26 Desember 2026

APK debug di Huawei JEF-NX9 (Android 10), dengan ketukan sungguhan lewat `adb`.

| Kriteria | Hasil |
|----------|-------|
| 1–8, 10, 13 | ✅ Lolos di HP |
| 9, 12 | ✅ Lewat test otomatis |
| 11 | ✅ Di Android tidak kembali setelah ditutup; iPhone lewat test otomatis |
| 14 | ✅ APK: Ulang Kata dan audio offline berjalan. ⏳ iPhone belum |
| Murotal lintas surat saat layar mati | ✅ Al-Kausar lanjut ke Al-Kafirun |

Temuan: kotak "Mengulang kata" tembus pandang di WebView. Sudah diperbaiki.
