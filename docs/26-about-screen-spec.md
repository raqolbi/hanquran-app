# 26 — Spesifikasi Layar Tentang HanQuran

**Tanggal:** 24 Juni 2026  
**Status:** ✅ Spesifikasi resmi MVP (P1)  
**Route:** `/settings/about`

---

## 1. Ringkasan Audit

| Pertanyaan | Hasil |
|------------|--------|
| Apakah fitur sudah ada di codebase? | ❌ Belum — tidak ada route atau komponen About |
| Apakah sudah terdokumentasi sebelumnya? | ❌ Tidak ada entri «Tentang HanQuran» di docs |
| Dampak pada Settings | Tambah **satu baris navigasi** di bagian bawah halaman Pengaturan |
| Klasifikasi MVP | **P1** — informasi resmi aplikasi; mendukung transparansi lisensi & credits |

Dokumen yang diperbarui: `08`, `10`, `12`, `14`, `05`, `20`, `18`, dan dokumen ini.

---

## 2. Tujuan Layar

Layar **Tentang HanQuran** menampilkan informasi resmi mengenai aplikasi kepada pengguna akhir — tanpa membuka dokumentasi developer atau README di GitHub.

Bukan layar pengaturan teknis; isinya informatif dan dapat diperbarui terpusat tanpa hardcode di komponen UI.

---

## 3. Navigasi

### Dari Pengaturan

Tambahkan item di **bagian bawah** halaman `/settings` (setelah Aksesibilitas):

```text
Tentang HanQuran  →
```

- Pola: baris navigasi (link) dalam card, konsisten dengan mobile-first Settings.
- Target: `/settings/about`
- Kembali dari About: `router.back()` — tidak `push` ke `/settings` agar riwayat browser tidak duplikat
- Kembali dari Pengaturan: selalu ke Beranda (`routes.home()`)

### Routing

| URL | Halaman | File |
|-----|---------|------|
| `/settings` | Pengaturan | `app/settings/page.tsx` |
| `/settings/about` | Tentang HanQuran | `app/settings/about/page.tsx` |

Builder route: `routes.settingsAbout()` di `lib/routes.ts`.

---

## 4. Konten (Scope)

Konten **tidak** di-hardcode penuh di komponen React. Struktur data di `lib/app-about.ts` + `data/about-credits.ts`; teks UI di `messages/{id,en}.json` namespace `about`.

### 4.1 Informasi Aplikasi

| Field | Sumber |
|-------|--------|
| Nama aplikasi | `lib/app-about.ts` (`APP_NAME`) |
| Deskripsi singkat | `messages` → `about.app.description` |
| Versi | `package.json` → `version` (impor tunggal di `lib/app-about.ts`) |

### 4.2 Tentang HanQuran

Menjelaskan (via i18n):

- Tujuan HanQuran
- Filosofi produk (empat prinsip: Memorization / Mobile / Offline / Simplicity First)
- Fokus aplikasi (bullet: repeat, audio per ayat, mode fokus, Mode Murotal, Media Session, lanjutkan hafalan, offline, preferensi lokal)

Konsep selaras `docs/00-vision.md` dan `docs/20-mvp-freeze.md` §3 — wording UI boleh disederhanakan untuk pengguna.

### 4.3 Credits

Kelompok **Sumber Data** (struktur di `data/about-credits.ts`, label via i18n):

| Sub-bagian | Sumber |
|------------|--------|
| Teks Al-Qur'an | [Tanzil Project](https://tanzil.net/) |
| Dataset JSON Al-Qur'an | [HanQuran Data Generator](https://github.com/raqolbi/hanquran-data-generator) |
| Transliterasi | [eQuran.id](https://equran.id/) |
| Audio Murottal | Para qari melalui [EveryAyah](https://everyayah.com/) |
| Waktu per kata (sorot kata) | [quran-align](https://github.com/cpfair/quran-align) — Collin Fair, **CC BY 4.0** (atribusi wajib, `docs/37`) |

Tambahan kategori teknologi **tidak** ditampilkan — hanya sumber data konten.

### 4.4 Repository & Lisensi

| Item | Sumber |
|------|--------|
| Tautan repository GitHub | `lib/app-about.ts` (`APP_REPOSITORY_URL`) |
| HanQuran Community License | tautan ke file `LICENSE` di repository |
| Lisensi komersial | tautan ke `COMMERCIAL-LICENSE.md` (opsional di UI) |

### 4.5 Kredit Pembuat (Beranda)

Konstanta di `lib/app-about.ts` — dipakai oleh `HomeFooter` dan kartu ajakan di Beranda. Layar Tentang **tidak** menampilkan tautan pembuat (hanya Sumber Data & Repository).

| Konstanta | Env pengganti (opsional, saat build) | Nilai bawaan |
|-----------|--------------------------------------|--------------|
| `APP_AUTHOR_NAME` | `NEXT_PUBLIC_AUTHOR_NAME` | CenyBug |
| `APP_AUTHOR_THREADS_URL` | `NEXT_PUBLIC_AUTHOR_THREADS_URL` | https://www.threads.com/@qolcore |
| `APP_AUTHOR_X_URL` | `NEXT_PUBLIC_AUTHOR_X_URL` | https://x.com/cenybug |
| `QOLCORE_URL` | `NEXT_PUBLIC_ORGANIZATION_URL` | https://qolcore.com |
| `APP_AUTHOR_THREADS_HANDLE` | — (diturunkan dari URL Threads `/@nama`) | @qolcore |

Aturan env:

- Dibaca saat **build** (`next build` / `build:android`) dan di-inline ke bundle; ubah env → build ulang / redeploy.
- **Tidak dipasang** → nilai bawaan.
- **Dikosongkan** (`NAMA=`) atau diisi `-` (untuk dashboard hosting yang menolak nilai kosong) → elemen **tidak dirender**:

| Env dikosongkan | Yang hilang |
|-----------------|-------------|
| `NEXT_PUBLIC_AUTHOR_THREADS_URL` | Tautan Threads di footer **dan** kartu ajakan Threads |
| `NEXT_PUBLIC_ANDROID_APP_URL` | Semua info aplikasi Android: kartu Beranda, footer, dan Pengaturan (`docs/66` §6) |
| `NEXT_PUBLIC_AUTHOR_X_URL` | Tautan X di footer (pemisah `·` ikut menyesuaikan) |
| `NEXT_PUBLIC_AUTHOR_NAME` | Baris "Dibuat oleh …" |
| `NEXT_PUBLIC_ORGANIZATION_URL` | Baris "Sebuah karya dari Qolcore" |

  Jika Threads dan X sama-sama kosong, `<nav>` sosial tidak dirender.
- URL hanya diterima bila `https://` (`resolvePublicUrl`); nilai tidak valid (mis. `javascript:`, `http://`) **disembunyikan** + `console.warn` saat build.
- Contoh di `.env.example`.

Kartu ajakan Threads memakai **konstanta yang sama** — jangan duplikasi URL (`docs/66` §5).

Teks UI: `messages` → `home.footer.*`

---

## 5. UI & Design System

Mengikuti pola Settings yang ada:

- Header sticky: tombol kembali + Logo 24px + judul «Tentang HanQuran»
- `SettingsSection` untuk setiap kelompok konten
- Card: radius 16px (`rounded-2xl`), border, padding 16px
- Typography: judul section `text-sm font-semibold`; body `text-sm text-muted-foreground`
- Link eksternal: `rel="noopener noreferrer"`, indikator aksesibilitas
- Layout: `max-w-2xl`, padding selaras `/settings`

---

## 6. Aksesibilitas

- Struktur heading: satu `h1` di header; `h2` per `SettingsSection`
- Semua tautan dapat difokus keyboard (`focus-visible:ring`)
- Tautan eksternal: `aria-label` atau teks yang jelas
- Versi aplikasi: dibaca screen reader (bukan hanya visual)

---

## 7. Implementasi (Referensi Kode)

| Area | File |
|------|------|
| Metadata & versi | `lib/app-about.ts` |
| Struktur credits | `data/about-credits.ts` |
| Layar | `app/settings/about/page.tsx` |
| Footer Beranda | `components/home-footer.tsx` |
| Link dari Settings | `app/settings/page.tsx` |
| Route helper | `lib/routes.ts` |
| i18n | `messages/id.json`, `messages/en.json` → `about.*` |
| Tes | `tests/lib/app-about.test.ts`, `tests/app/settings-about.test.tsx` |

---

## 8. Klasifikasi MVP

| Prioritas | Alasan |
|-----------|--------|
| **P1** | Melengkapi Pengaturan; transparansi credits & lisensi; risiko teknis rendah |

Bukan P0 blocker rilis, tetapi **termasuk MVP lengkap** bersama fitur Settings lainnya.

---

## Changelog

| Tanggal | Perubahan |
|---------|-----------|
| 2 November 2026 | §4.3: kredit quran-align (CC BY 4.0) untuk sorot kata; EveryAyah ditautkan; rincian lisensi di `THIRD_PARTY_NOTICES.md` |
| 2 November 2026 | §4.5: tabel konstanta dirapikan; tautan pembuat dapat diganti env `NEXT_PUBLIC_*` (tidak dipasang → bawaan, dikosongkan/`-` → disembunyikan); ditegaskan bahwa layar Tentang tidak menampilkan tautan pembuat |
| 17 Agustus 2026 | Overlay Gate Threads memakai `APP_AUTHOR_THREADS_URL` yang sama (`docs/34`) |
| 10 Juli 2026 | Tambah §4.5 kredit pembuat Beranda (`HomeFooter`, konstanta `lib/app-about.ts`) |
| 24 Juni 2026 | Dokumen awal — audit, scope, routing, konten, P1 |

---

Dokumen ini disimpan sebagai `docs/26-about-screen-spec.md`.
