<p align="center">
  <img src="./branding/logo-wtext.png" alt="HanQuran — Read, Listen, Memorize." width="300" />
</p>

**Platform hafalan Al-Qur'an** — source code publik, lisensi komunitas. Audio per ayat, repeat, mode fokus, dan dukungan offline. Tanpa akun. Mobile-first.

[![License: HCCL v1.0](https://img.shields.io/badge/License-HCCL%20v1.0-2ea44f)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-000?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/tests-567%20passing-brightgreen)](./tests)

Repository: [github.com/raqolbi/hanquran-app](https://github.com/raqolbi/hanquran-app)

---

## Tentang HanQuran

### Apa itu HanQuran?

HanQuran adalah aplikasi web (PWA) untuk **menghafal dan murojaah** Al-Qur'an. Bukan sekadar pembaca Quran — fokus utamanya adalah **pengulangan terpandu audio**, **mode baca bebas distraksi**, dan **pembelajaran yang dapat dilanjutkan** dari posisi terakhir.

### Tujuan project

Menjadi platform hafalan Al-Qur'an yang source code-nya terbuka untuk komunitas, dengan lisensi yang mendukung penggunaan non-komersial — termasuk penggunaan **offline** setelah konten diunduh. Visi lengkap: [`docs/00-vision.md`](./docs/00-vision.md).

### Filosofi produk

| Prinsip | Makna |
|---------|--------|
| **Memorization First** | Setiap keputusan produk dievaluasi: *apakah ini membantu menghafal?* |
| **Mobile First** | Dirancang untuk layar kecil dan sentuhan |
| **Offline First** | Setelah unduhan, aplikasi tidak bergantung pada internet |
| **Simplicity First** | Tanpa registrasi, tanpa login, tanpa konfigurasi rumit |

Alur inti yang dituju:

```text
Buka aplikasi → Pilih surat → Putar audio → Aktifkan repeat → Mode fokus → Hafal
```

### Aplikasi Android HanQuran

Selain versi web di repo ini, ada [aplikasi Android HanQuran](https://store.qolcore.com/p/?s=hanquran) yang gratis diunduh. Aplikasi itu menambah rencana hafalan, tes, dan jadwal murajaah untuk Juz 30. **HanQuran Pro** membuka alat yang sama untuk semua juz dengan sekali bayar. Semua fitur di repo ini tetap gratis.

### Fokus aplikasi

- Hafalan (tahfidz) dengan **pengulangan** ayat / rentang ayat / seluruh surat
- **Ulang Kata** — ketuk kata (atau seret beberapa kata) untuk diulang terus, dengan jeda menirukan
- Audio tilawah **per ayat** dari 14 qari, **sorot kata** yang sedang dibaca, kecepatan 0.5×–1.5×
- **Mode Fokus** — satu ayat, minim distraksi
- **Lanjutkan Membaca** dari posisi terakhir
- Preferensi lokal (bahasa UI, qari, tampilan ayat, aksesibilitas)

### Status project saat ini

| Aspek | Keterangan |
|-------|------------|
| **Versi** | `0.7.0` (belum di-tag) |
| **Scope** | MVP V1 dibekukan di [`docs/20-mvp-freeze.md`](./docs/20-mvp-freeze.md) |
| **Implementasi** | Core MVP + Growth `0.2.0`–`0.7.0` — lihat [`RELEASE.md`](./RELEASE.md) |
| **Pengujian** | 567 test (Vitest), semua lulus; `typecheck` & `lint` di CI |
| **Deploy** | PWA di [Vercel](./docs/25-deployment-vercel.md); Android via Capacitor ([`docs/32`](./docs/32-capacitor-android-platform.md)) |

**Sudah diimplementasikan** (diverifikasi dari codebase): daftar 114 surat (di-SSG, ada di HTML awal), detail surat (SSG + SEO), audio player (kecepatan putar 0.5×–1.5×, prefetch ayat berikutnya), 14 qari, **sorot kata** (12 qari, data quran-align), **Ulang Kata** (ketuk/seret kata + jeda menirukan), repeat engine + badge progress `x/y`, mode fokus (+ pintasan keyboard), **Mode Murotal**, Media Session (lock screen), favorit surat, lanjutkan hafalan, auto follow playback, layar Tentang HanQuran, i18n UI (`id` / `en`), unduh offline per surat, Service Worker, PWA (manifest, install prompt, offline shell, splash), Vercel Analytics, aplikasi Android (Capacitor), lompat ke ayat & juz, salin & bagikan ayat, font Amiri Quran untuk rasm Utsmani.

**Belum selesai / di luar MVP V1** (dokumentasi resmi): uji perangkat iPhone & APK untuk Ulang Kata / audio offline / kecepatan putar, sorot kata untuk Al-Juhaynee & Warsh, persist posisi audio, verifikasi E2E offline, error tracking produksi, seluruh kriteria rilis di [`docs/20-mvp-freeze.md`](./docs/20-mvp-freeze.md) §9.

---

## Daftar Isi

- [Screenshot](#screenshot)
- [Fitur](#fitur)
- [Tech Stack](#tech-stack)
- [Arsitektur](#arsitektur)
- [Struktur Folder](#struktur-folder)
- [Prasyarat](#prasyarat)
- [Instalasi](#instalasi)
- [Menjalankan Project](#menjalankan-project)
- [Environment Variables](#environment-variables)
- [Pengujian](#pengujian)
- [Deployment](#deployment)
- [Dokumentasi](#dokumentasi)
- [Komunitas & Kontribusi](#komunitas--kontribusi)
- [Credits](#credits)
- [Maintainer](#maintainer)
- [License](#license)

---

## Screenshot

Pratinjau antarmuka HanQuran — mobile-first, UI Bahasa Indonesia (diambil dari build 0.6.0, 2 Nov 2026).

<p align="center">
  <img src="./docs/images/beranda.png" alt="Beranda HanQuran — kartu Lanjutkan Membaca, pencarian, filter favorit, dan daftar 114 surat" width="400" />
  <br><sub><strong>Beranda</strong> — Lanjutkan Membaca, pencarian, filter favorit, daftar surat</sub>
</p>

| Detail surat | Ulang Kata |
| :---: | :---: |
| <img src="./docs/images/detail-surat.png" alt="Detail surat Al-Faatiha — kata yang sedang dibaca disorot hijau, terjemahan, transliterasi, pemutar audio dengan kecepatan putar" width="360" /> | <img src="./docs/images/ulang-kata.png" alt="Ulang Kata di Al-Baqarah ayat 2 — kata 2–4 berbingkai kuning diulang terus, chip status dengan tombol Berhenti" width="360" /> |
| <sub><strong>Detail surat</strong> — sorot kata saat tilawah, terjemahan & transliterasi, kecepatan putar</sub> | <sub><strong>Ulang Kata</strong> — ketuk atau seret kata, diulang terus dengan jeda menirukan</sub> |

| Mode Fokus | Pengaturan Pengulangan |
| :---: | :---: |
| <img src="./docs/images/mode-fokus.png" alt="Mode Fokus — satu ayat Al-Ikhlas per layar dengan sorot kata dan kontrol audio" width="360" /> | <img src="./docs/images/pengaturan-repeat.png" alt="Dialog Pengaturan Pengulangan — jumlah dan target pengulangan, rentang ayat" width="360" /> |
| <sub><strong>Mode Fokus</strong> — satu ayat, minim distraksi, sorot kata</sub> | <sub><strong>Pengulangan</strong> — jumlah (1×–tanpa batas), target ayat / rentang / surat</sub> |

<p align="center">
  <img src="./docs/images/pengaturan.png" alt="Halaman Pengaturan — qari bertanda Sorot kata, Ikuti Ayat yang Diputar, Sorot Kata, Jeda Menirukan, Mode Murotal, ukuran teks" width="360" />
  <br><sub><strong>Pengaturan</strong> — qari, pemutaran (sorot kata, jeda menirukan, Murotal), ukuran teks, offline, aksesibilitas</sub>
</p>

---

## Fitur

### Pengguna

| Fitur | Deskripsi |
|-------|-----------|
| **Beranda** | 114 surat, pencarian (nama, arti, nomor, atau rujukan seperti `2:255` dan `juz 30`), filter favorit & juz, kartu Lanjutkan Membaca (posisi terakhir dibaca) |
| **Detail Surat** | Ayat rasm Utsmani (font Amiri Quran), **sorot kata saat tilawah** (12 dari 14 qari), terjemahan & transliterasi (toggle), favorit, audio per ayat, unduh offline, **lompat ke ayat**, **salin & bagikan ayat** |
| **Pengulangan** | 1×, 3×, 5×, 10×, 25×, 50×, tanpa batas — untuk ayat aktif, rentang ayat, atau seluruh surat; badge progres `x/y` |
| **Mode Murotal** | Tilawah berkelanjutan ke ayat & surat berikutnya sampai dihentikan; sakelarnya ada di pemutar audio |
| **Layar kunci** | Kontrol putar/jeda & ayat sebelum/berikut di notifikasi / layar kunci (Media Session; Android: notifikasi media) |
| **Kecepatan Putar** | 0.5× – 1.5× di pemutar audio (nada tidak berubah), tersimpan otomatis |
| **Ulang Kata** | Ketuk kata di ayat aktif → diulang terus; tekan lama lalu seret → ulang rentang kata; jeda menirukan 0–3 dtk |
| **Mode Fokus** | Satu ayat per layar, navigasi ayat (juga ← / → dan Spasi di keyboard), audio & repeat, sorot kata, ulang kata |
| **Pengaturan** | Bahasa UI, qari, Ikuti Ayat yang Diputar, Sorot Kata, Jeda Menirukan, Mode Murotal, Unduh Audio Otomatis, ukuran teks Arab, kontras tinggi, animasi, status & hapus audio tersimpan |
| **Cara Pakai** | Halaman petunjuk di Pengaturan + petunjuk sekali tampil untuk Ulang Kata |
| **Bahasa** | UI Bahasa Indonesia & English; terjemahan ayat mengikuti bahasa |
| **Tentang HanQuran** | Informasi aplikasi, filosofi, credits, repository & lisensi |
| **Offline** | Seluruh teks Al-Qur'an tersedia offline; **Simpan Offline** audio per surat + qari; opsi Unduh Audio Otomatis |
| **PWA** | Instal ke layar utama, splash screen, halaman fallback offline |
| **Android** | Aplikasi Capacitor dengan audio latar & notifikasi media (`docs/32`) |

### Developer

| Fitur | Lokasi |
|-------|--------|
| Service layer Quran | `services/quran/` |
| Audio controller & Media Session | `services/audio-controller.ts`, `services/media-session.ts` |
| Repeat engine | `services/repeat-engine.ts` |
| Sorot kata (data waktu per kata) | `services/quran/word-timings.ts`, `hooks/use-active-word-range.ts` |
| Ulang Kata | `services/word-loop-engine.ts`, `services/quran/word-clip.ts`, `stores/wordLoopStore.ts` |
| State (Zustand) | `stores/` |
| Persistensi pengguna (Dexie) | `services/db/` |
| Custom analytics | `lib/analytics/` — lihat [`docs/analytics.md`](./docs/analytics.md) |

### Rute aplikasi

| Rute | Halaman |
|------|---------|
| `/` | Beranda |
| `/surah/[id]` | Detail surat (`?ayah=` opsional) |
| `/focus/[id]` | Mode fokus (`?ayah=` opsional) |
| `/settings` | Pengaturan |
| `/settings/help` | Cara Pakai |
| `/settings/about` | Tentang HanQuran |

Spesifikasi lengkap: [`docs/14-routing-spec.md`](./docs/14-routing-spec.md).

---

## Tech Stack

| Lapisan | Teknologi |
|---------|-----------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| Bahasa | [TypeScript 5.7](https://www.typescriptlang.org/) |
| UI | [React 19](https://react.dev/), [Tailwind CSS 4](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) (`@base-ui/react`) |
| Animasi | [Motion](https://motion.dev/) |
| State runtime | [Zustand 5](https://zustand.docs.pmnd.rs/) |
| Persistensi | [Dexie 4](https://dexie.org/) (IndexedDB) |
| i18n UI | [next-intl 4](https://next-intl.dev/) — `id`, `en` |
| PWA | Service Worker (`public/sw.js`), Web App Manifest |
| Analytics | [@vercel/analytics](https://vercel.com/docs/analytics) |
| Testing | [Vitest 4](https://vitest.dev/) + Testing Library (environment `node`, jsdom per file), ESLint 9, `tsc --noEmit` |

Keputusan arsitektur dibekukan: [`docs/20-mvp-freeze.md`](./docs/20-mvp-freeze.md) Bagian 7.

---

## Arsitektur

### Konten Quran (static dataset)

```text
public/data/*  →  services/quran/*  →  hooks  →  UI
```

Konten Quran **tidak** disimpan di Dexie. Sumber kebenaran: dataset statis di `public/data/`. Detail: [`docs/23-static-dataset-architecture.md`](./docs/23-static-dataset-architecture.md).

### Data pengguna

```text
UI  →  Zustand stores  →  Dexie (settings, favorites, lastRead, downloadManifest)
```

### Audio

```text
CDN tilawah (everyayah.com)  →  AudioController  →  HTMLAudioElement
                                      ↓
                              Cache Storage (Service Worker)
```

### Offline & PWA

- **Service Worker (`v5`):** `hanquran-static-v2`, `hanquran-shell-v2` (halaman, kunci tanpa query), `hanquran-rsc-v1` (payload navigasi, network-first), `hanquran-data-v3`, `hanquran-audio-v1` (mendukung Range → 206)
- **Registrasi SW:** production only — `lib/register-service-worker.ts`

> **Penting:** PWA dan Service Worker **tidak aktif** di `npm run dev`. Uji dengan `npm run build && npm start` atau deployment Vercel.

---

## Struktur Folder

```text
hanquran-app/
├── app/                 # Next.js App Router (halaman & layout)
├── components/          # UI layar, shared, primitives (ui/)
├── hooks/               # Custom React hooks
├── lib/                 # Utilitas, analytics, routes, PWA helpers
├── services/            # Quran loader, audio, repeat, download, db
├── stores/              # Zustand (audio, user, repeat, offline, wordLoop)
├── types/               # TypeScript types domain
├── i18n/                # Konfigurasi next-intl
├── messages/            # String UI (id.json, en.json)
├── data/                # reciters.json (qari), word-timing-reciters.json (qari bersorot kata)
├── public/
│   ├── data/            # Dataset Quran & terjemahan (114 surat), word-timings/ (quran-align)
│   ├── sw.js            # Service Worker
│   ├── manifest.json    # PWA manifest
│   └── branding/        # Logo
├── tests/               # Unit & integration tests (Vitest)
└── docs/                # Dokumentasi proyek (vision, spec, tasks, …)
```

Referensi lengkap: [`docs/16-folder-structure.md`](./docs/16-folder-structure.md).

---

## Prasyarat

| Tool | Versi minimum |
|------|---------------|
| Node.js | 22 LTS (minimal 20.9) |
| npm | 10 |

---

## Instalasi

```bash
git clone git@github.com:raqolbi/hanquran-app.git
cd hanquran-app
npm install
```

MVP **tidak memerlukan** kredensial API eksternal. Konten Quran dari `public/data/*`; audio dari CDN tilawah; daftar qari dari `data/reciters.json`.

Panduan developer lengkap: [`docs/SETUP.md`](./docs/SETUP.md).

---

## Menjalankan Project

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Dev server di http://localhost:3000 |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan build produksi |
| `npm run test` | Unit & integration tests |
| `npm run test:watch` | Tests mode watch |
| `npm run lint` | ESLint |
| `npm run typecheck` | Cek tipe TypeScript (`tsc --noEmit`) |
| `npm run android:sync` | Export static + patch audio native + `cap sync` (`docs/32`) |

---

## Environment Variables

MVP **tidak mewajibkan** environment variable. File contoh: [`.env.example`](./.env.example).

```bash
# Opsional — salin jika diperlukan di masa depan
cp .env.example .env.local
```

Variabel opsional (dibaca saat **build**, ubah → build ulang / redeploy):

| Variabel | Fungsi |
|----------|--------|
| `NEXT_PUBLIC_SITE_URL` | Domain final untuk canonical, sitemap, robots (wajib di Vercel Production) |
| `NEXT_PUBLIC_AUTHOR_NAME` | Nama pembuat di footer Beranda |
| `NEXT_PUBLIC_AUTHOR_THREADS_URL` | Tautan Threads di kartu ajakan & footer; handle `@nama` di teks ajakan ikut berubah |
| `NEXT_PUBLIC_AUTHOR_X_URL` | Tautan X di footer |
| `NEXT_PUBLIC_ORGANIZATION_URL` | Tautan organisasi (Qolcore) di footer |
| `NEXT_PUBLIC_ANDROID_APP_URL` | Tautan aplikasi Android di Beranda & Pengaturan |

Tidak dipasang → nilai bawaan. Dikosongkan (`NAMA=`) atau diisi `-` → elemen disembunyikan (URL Threads kosong juga mematikan ajakan Threads). URL harus `https://`; nilai tidak valid ikut disembunyikan. Rincian: [`docs/26-about-screen-spec.md`](./docs/26-about-screen-spec.md) §4.5.

Variabel khusus (mis. Sentry) dapat ditambahkan saat Phase 8 release monitoring diimplementasikan — lihat [`docs/18-development-tasks.md`](./docs/18-development-tasks.md).

---

## Pengujian

```bash
npm run test
```

- **567 test / 110 file** di `tests/` (Vitest + fake-indexeddb; environment default `node`, file yang butuh DOM memakai `// @vitest-environment jsdom`) — semua lulus per 25 Des 2026
- Konfigurasi: `vitest.config.ts`, setup: `tests/setup.ts`

---

## Deployment

### PWA (saluran utama)

HanQuran di-host di **Vercel**:

- **Production:** branch `main`
- **Preview:** otomatis per PR / push branch
- **Staging opsional:** branch `staging` + subdomain

Panduan lengkap, checklist QA, dan rollback: [`docs/25-deployment-vercel.md`](./docs/25-deployment-vercel.md).

### Android (APK / Play Store)

Platform tambahan via **Capacitor** — sumber UI/data sama dengan PWA; tidak mengganti saluran web.

```bash
npm run android:sync          # export static + cap sync
npm run android:bundle        # AAB release (butuh keystore — lihat di bawah)
```

| Item | Dokumen / lokasi |
|------|------------------|
| Spek platform & fase A0–A5 | [`docs/32-capacitor-android-platform.md`](./docs/32-capacitor-android-platform.md) |
| Privacy / Data safety Play | [`docs/33-play-store-privacy-and-data-safety.md`](./docs/33-play-store-privacy-and-data-safety.md) |
| Rilis 0.7.0: lompat ayat, bagikan, kartu ajakan | [`docs/66-rilis-0.7.0-spec.md`](./docs/66-rilis-0.7.0-spec.md) |
| Keystore lokal | `android/keystore.properties.example` → salin ke `keystore.properties` (**jangan commit**) |
| CI export | `.github/workflows/android-export.yml` |
| CI AAB (opsional) | `.github/workflows/android-aab.yml` (`workflow_dispatch` / tag `v*`) |

Catatan rilis: [`RELEASE.md`](./RELEASE.md).

---

## Dokumentasi

| Dokumen | Isi |
|---------|-----|
| [`docs/00-vision.md`](./docs/00-vision.md) | Visi, misi, positioning |
| [`docs/20-mvp-freeze.md`](./docs/20-mvp-freeze.md) | Scope MVP V1 (dibekukan) |
| [`docs/SETUP.md`](./docs/SETUP.md) | Setup developer |
| [`docs/18-development-tasks.md`](./docs/18-development-tasks.md) | Backlog & progress implementasi |
| [`docs/13-component-tree.md`](./docs/13-component-tree.md) | Pohon komponen aktual |
| [`docs/14-routing-spec.md`](./docs/14-routing-spec.md) | Spesifikasi rute |
| [`docs/16-folder-structure.md`](./docs/16-folder-structure.md) | Struktur folder aktual |
| [`docs/06-database-schema.md`](./docs/06-database-schema.md) | Schema Dexie (v5) & Cache Storage |
| [`docs/15-state-management.md`](./docs/15-state-management.md) | State & persistensi |
| [`docs/07-api-integration.md`](./docs/07-api-integration.md) | Sumber data & integrasi |
| [`docs/26-about-screen-spec.md`](./docs/26-about-screen-spec.md) | Layar Tentang HanQuran |
| [`docs/27-media-session-api-spec.md`](./docs/27-media-session-api-spec.md) | Media Session API (lock screen) |
| [`docs/28-playback-settings.md`](./docs/28-playback-settings.md) | Pengaturan pemutaran: Ikuti Ayat yang Diputar, Sorot Kata, Jeda Menirukan, kecepatan putar |
| [`docs/30-offline-behavior-spec.md`](./docs/30-offline-behavior-spec.md) | Perilaku offline (+ addendum APK) |
| [`docs/32-capacitor-android-platform.md`](./docs/32-capacitor-android-platform.md) | Platform Capacitor Android |
| [`docs/33-play-store-privacy-and-data-safety.md`](./docs/33-play-store-privacy-and-data-safety.md) | Privasi & Data safety Play |
| [`docs/34-threads-gate-spec.md`](./docs/34-threads-gate-spec.md) | Gerbang Threads (dihapus di 0.7.0, riwayat) |
| [`docs/66-rilis-0.7.0-spec.md`](./docs/66-rilis-0.7.0-spec.md) | Spesifikasi rilis 0.7.0 |
| [`docs/35-seo-spec.md`](./docs/35-seo-spec.md) | SEO & discoverability |
| [`docs/36-performance-cwv.md`](./docs/36-performance-cwv.md) | Performa beranda & Core Web Vitals |
| [`docs/37-word-highlight-spec.md`](./docs/37-word-highlight-spec.md) | Sorot kata saat tilawah (data quran-align) |
| [`docs/38-word-loop-spec.md`](./docs/38-word-loop-spec.md) | Ulang kata / rentang kata untuk hafalan |
| [`docs/39-followup-fixes-plan.md`](./docs/39-followup-fixes-plan.md) | Rencana perbaikan lanjutan (sisa audit) |
| [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) | Atribusi & lisensi pihak ketiga |
| [`docs/19-document-audit.md`](./docs/19-document-audit.md) | Audit dokumentasi & status tiap dokumen |
| [`docs/analytics.md`](./docs/analytics.md) | Event Vercel Analytics |
| [`CLAUDE.md`](./CLAUDE.md) | Konvensi penulisan kode & dokumen |

---

## Komunitas & Kontribusi

### Model lisensi & kontribusi

Source code HanQuran tersedia secara publik di GitHub di bawah
**[HanQuran Community License v1.0](./LICENSE) (HCCL)** — gratis untuk
penggunaan non-komersial; penggunaan komersial memerlukan izin tertulis
(lihat [`COMMERCIAL-LICENSE.md`](./COMMERCIAL-LICENSE.md)).

Repository menerima kontribusi komunitas: fork, modifikasi untuk penggunaan
non-komersial, dan pull request sesuai HCCL.

### Melaporkan bug

1. Cek [Issues](https://github.com/raqolbi/hanquran-app/issues) yang sudah ada.
2. Buat issue baru dengan:
   - Langkah reproduksi
   - Perilaku yang diharapkan vs aktual
   - Browser / perangkat (terutama untuk audio, PWA, offline)
   - Screenshot atau log jika relevan

### Mengajukan feature request

1. Baca scope MVP di [`docs/20-mvp-freeze.md`](./docs/20-mvp-freeze.md) — fitur di luar scope diklasifikasikan Post-MVP / Growth / Future Vision.
2. Buka [GitHub Issue](https://github.com/raqolbi/hanquran-app/issues) dengan label atau judul yang jelas menjelaskan masalah pengguna dan manfaat hafalan.

### Berkontribusi (kode)

1. Fork repository & buat branch fitur.
2. Ikuti konvensi di [`CLAUDE.md`](./CLAUDE.md) (Bahasa Indonesia untuk UI & docs; nama kode tetap Inggris).
3. Pastikan `npm run test` dan `npm run build` lulus.
4. Buka Pull Request ke `main` dengan deskripsi perubahan dan tautan ke task di [`docs/18-development-tasks.md`](./docs/18-development-tasks.md) jika ada.

Panduan lengkap: [`CONTRIBUTING.md`](./CONTRIBUTING.md).

---

## Credits

Sumber eksternal dan library yang **benar-benar dipakai** oleh project:

### Data & audio

| Sumber | Penggunaan |
|--------|------------|
| **Dataset statis `public/data/`** | Teks Arab Uthmani, metadata surat, terjemahan `id` & `en` (manifest v1.0.0, 114 surat / 6236 ayat) |
| **[EveryAyah](https://everyayah.com/)** | CDN audio tilawah per ayat (`AYAH_AUDIO_BASE_URL` di `services/quran/audio-config.ts`) |
| **`data/reciters.json`** | Metadata qari yang didukung (slug CDN + nama tampilan) |
| **[Tanzil Project](https://tanzil.net/)** | Teks Al-Qur'an Utsmani (diolah lewat [HanQuran Data Generator](https://github.com/raqolbi/hanquran-data-generator)) |
| **[eQuran.id](https://equran.id/)** | Transliterasi |
| **[quran-align](https://github.com/cpfair/quran-align)** | Data waktu per kata untuk sorot kata — © Collin Fair, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); diolah oleh `scripts/build-word-timings.mjs` |
| **[Amiri Quran](https://github.com/aliftype/amiri)** | Font teks Al-Qur'an — © The Amiri Project Authors, SIL OFL 1.1 |

Rincian lisensi & perubahan yang kami lakukan: [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

### Framework & library utama

Next.js · React · TypeScript · Tailwind CSS · shadcn/ui · Zustand · Dexie · next-intl · Motion · Lucide React · Vitest

### Infrastruktur

| Layanan | Penggunaan |
|---------|------------|
| **[Vercel](https://vercel.com/)** | Hosting & deployment |
| **Vercel Analytics** | Page views & custom events produksi |

### Branding

Aset logo di `public/branding/` — komponen [`components/shared/Logo.tsx`](./components/shared/Logo.tsx).

---

## Maintainer

| | |
|---|---|
| **Repository** | [github.com/raqolbi/hanquran-app](https://github.com/raqolbi/hanquran-app) |
| **Maintainer** | [Ramadian (@raqolbi)](https://github.com/raqolbi) |

---

## ☕ Support the Project / Dukung Pengembang

If you find this project useful, consider supporting its hosting and development:  
Jika kamu merasa projek ini bermanfaat, kamu bisa memberikan dukungan operasional server & domain lewat link berikut:

<p align="left">
  <a href="https://saweria.co/cenybug" target="_blank">
    <img src="https://img.shields.io/badge/Donate-Saweria-orange?style=for-the-badge&logo=coffee&logoColor=white" alt="Saweria" />
  </a>
  <a href="https://ko-fi.com/cenybug" target="_blank">
    <img src="https://img.shields.io/badge/Donate-Ko--fi-red?style=for-the-badge&logo=ko-fi&logoColor=white" alt="Ko-fi" />
  </a>
</p>

---

## License

HanQuran is licensed under the **[HanQuran Community License v1.0](./LICENSE)** (HCCL).

| Penggunaan | Izin |
|------------|------|
| Pribadi, pendidikan, riset | ✅ Gratis (non-komersial) |
| Masjid, sekolah Islam, lembaga keagamaan, nirlaba | ✅ Gratis (non-komersial) |
| Fork, modifikasi, self-host non-komersial, kontribusi PR | ✅ Sesuai HCCL |
| SaaS, aplikasi berbayar, white-label, redistribusi komersial, dll. | ❌ Memerlukan **izin tertulis** — lihat [`COMMERCIAL-LICENSE.md`](./COMMERCIAL-LICENSE.md) |

Dengan menggunakan atau mendistribusikan software ini, Anda setuju pada ketentuan
di `LICENSE`. Software disediakan **"as is"** tanpa garansi.

Pertanyaan lisensi komersial: buka issue atau hubungi maintainer melalui
[github.com/raqolbi/hanquran-app](https://github.com/raqolbi/hanquran-app).

---

<p align="center">
  <strong>HanQuran</strong> — Read, Listen, Memorize.
</p>
