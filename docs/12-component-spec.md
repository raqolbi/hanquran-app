# Component Specification

## HanQuran V1

**Terakhir disinkronkan dengan kode:** 2 November 2026 (versi `0.6.0`).

> **Cara membaca dokumen ini.** Sebagian besar bagian di bawah adalah **spek desain** (tujuan, visual, perilaku) yang ditulis sebelum implementasi. Nama komponen dan bentuk props di spek desain **tidak selalu** sama dengan kode. Gunakan tabel **Status Implementasi** di bawah sebagai acuan nama & file nyata. Bila spek dan kode berbeda pada **perilaku**, kode + dokumen spesifik fitur (`docs/22`–`docs/36`) yang berlaku; bila berbeda pada **visual**, spek ini + `docs/09`/`docs/10` yang berlaku.

---

# Status Implementasi

| § | Nama di spek | Komponen / file aktual | Status |
|---|--------------|------------------------|--------|
| 1 | ContinueReadingCard | `ContinueReading` — `components/continue-reading.tsx` | ✅ Ada (nama berbeda) |
| 2 | SearchInput | `components/search-input.tsx` | ✅ Ada |
| 3 | FavoriteFilter | `FilterChips` — `components/filter-chips.tsx` | ✅ Ada (nama berbeda) |
| 4 | SurahCard | `components/surah-card.tsx` (+ `lazy-surah-card.tsx`) | ✅ Props sesuai kode (diperbarui 2 Nov 2026) |
| 5 | FavoriteButton | tombol di `SurahCard` & `SurahDetailHeader` | ⚪ Bukan komponen terpisah |
| 6 | SurahMetaHeader | `SurahDetailHeader` — `components/surah-detail-header.tsx` | ✅ Ada (nama & props berbeda) |
| 7 | VerseDisplayControls | `components/verse-display-controls.tsx` | ✅ Ada |
| 8, 8b, 8c | TranslationToggle, TransliterationToggle, FocusModeButton | tombol di dalam `VerseDisplayControls` | ⚪ Bukan komponen terpisah |
| 9 | AyahCard | `components/ayah-card.tsx` | ✅ Ada |
| 10 | AyahWordHighlight | sorot kata di `components/quran-ayah-text.tsx` (`docs/37`) | ✅ Diimplementasi dengan nama lain; file stub lama dihapus |
| 11 | AudioPlayer | `components/audio-player.tsx` | ✅ Ada |
| 12 | RepeatSelector | `components/repeat-selector.tsx` | ✅ Ada |
| 13 | RepeatSettingsDialog | `components/repeat-settings-dialog.tsx` | ✅ Ada |
| 14 | RepeatStatus | `components/repeat-status.tsx` | ✅ Ada |
| 15 | RepeatProgressBadge | `components/repeat-progress-badge.tsx` | ✅ Ada |
| 16 | FocusModeScreen | `app/focus/[id]/page.tsx` (`FocusModeLoaded`) | ✅ Ada (halaman, bukan komponen) |
| 17 | FocusModePlayer | — | 🗑️ Dihapus — digantikan `AudioPlayer` |
| 18 | SettingsCard | `SettingsSection` / `SettingsRow` — `components/settings-section.tsx` | ✅ Ada (nama berbeda) |
| 19 | ReciterSelector | `Select` qari di `app/settings/page.tsx` | ⚪ Bukan komponen terpisah |
| 20 | BottomNavigation | — | 🗑️ Dihapus — tidak dipakai di MVP |
| 21 | BottomSheet | `Drawer` — `components/ui/drawer.tsx` | ✅ Ada sebagai primitive |
| 22 | OfflineStatusBadge | `components/offline-status-badge.tsx` | ✅ Ada |
| 23 | ConnectionIndicator | ekspor dari `components/offline-status-badge.tsx` | ✅ Ada |
| 24 | SurahOfflineDownload | `components/surah-offline-download.tsx` | ✅ Ada |
| 25 | OfflineBanner | — | 🚫 Belum ada (tidak dijadwalkan) |
| 26 | EmptyState | markup kosong inline di `HomeClient` | ⚪ Bukan komponen terpisah |
| 27 | Logo / LogoWithText | `components/shared/Logo.tsx` | ✅ Ada |
| 28 | HomeFooter | `components/home-footer.tsx` | ✅ Ada |
| 29 | ThreadsGate | — | 🗑️ dihapus di 0.7.0, diganti `HomeInvites` (`docs/66` §6.3) |

Legenda: ✅ ada · ⚪ digabung ke komponen lain · ⏸️ ditunda · 🗑️ dihapus (tidak dipakai) · 🚫 tidak ada.

Komponen nyata yang **tidak** punya bagian di spek ini: `HomeClient`, `SurahDetailClient`, `SurahDetailTopChrome`, `SurahDetailScrollSpacer`, `StartAyahSync`, `InstallBanner`, `LocaleText`, `NativeAwareLink`, `JsonLd`, `ErrorBoundary`/`ErrorFallback` — lihat `docs/13-component-tree.md`.

---

# Purpose

Dokumen ini mendefinisikan seluruh komponen utama HanQuran.

Digunakan sebagai acuan:

* Design
* Frontend Development
* Component Library
* QA
* V0 Generation
* Copilot
* Claude Review

---

# Design Principles

Semua komponen harus mengikuti prinsip:

1. Memorization First
2. Mobile First
3. Offline First
4. Calm Interface
5. Quran Text Dominance

Prioritas visual:

1. Quran Text
2. Audio & Repeat
3. Progress
4. Navigation
5. Decorative Elements

---

# Shared Types

```ts
type RepeatTarget =
  | "current_ayah"
  | "ayah_range"
  | "entire_surah"

type RepeatCount =
  | 1
  | 5
  | 10
  | 25
  | 50
  | typeof INFINITE // Number.POSITIVE_INFINITY — lib/repeat-options.ts

// Nilai data = bahasa Inggris; label UI "Makkiyah"/"Madaniyah" via i18n.
type RevelationType =
  | "Meccan"
  | "Medinan"

type ConnectionStatus =
  | "online"
  | "offline_ready"
  | "downloading"
  | "download_failed"
  | "offline"
```

---

# Module Mapping

Komponen di dokumen ini dipetakan ke modul pada `05-module-catalog.md`. Untuk nama file nyata, gunakan tabel **Status Implementasi** di atas.

| Component             | Module           | Alias di Module Catalog                                                 |
| --------------------- | ---------------- | ----------------------------------------------------------------------- |
| ContinueReadingCard   | Reading Resume   | ContinueReadingCard                                                     |
| SearchInput           | Shared           | —                                                                       |
| FavoriteFilter        | Quran            | —                                                                       |
| SurahCard             | Quran            | SurahCard                                                               |
| LazySurahCard         | Quran            | Lazy mount wrapper Beranda — `components/lazy-surah-card.tsx`           |
| FavoriteButton        | Quran            | FavoriteButton                                                          |
| SurahMetaHeader       | Quran            | SurahHeader                                                             |
| VerseDisplayControls  | Quran            | ActionBar (legacy)                                                        |
| TranslationToggle     | Quran            | TranslationToggle (child of VerseDisplayControls)                         |
| TransliterationToggle | Quran            | —                                                                         |
| FocusModeButton       | Quran            | —                                                                         |
| AyahCard              | Quran            | AyahItem                                                                |
| AyahWordHighlight     | Memorization     | HighlightEngine output                                                  |
| AudioPlayer           | Audio            | AudioBar + repeat inline + transport                                    |
| RepeatSelector        | Memorization     | `variant`: `inline` (produksi) \| `panel` (legacy)                      |
| RepeatSettingsDialog  | Memorization     | RepeatOption; Drawer mobile / Dialog desktop (`DESKTOP_DIALOG_MEDIA`)   |
| RepeatProgressBadge   | Memorization     | Badge fraksi x/y di audio bar & RepeatStatus                            |
| RepeatStatus          | Memorization     | Kartu status + badge x/y — panel/dialog (bukan chrome bawah)            |
| FocusModeScreen       | Memorization     | FocusPage + FocusAyah + AudioPlayer                                     |
| FocusModePlayer       | Memorization     | **Legacy** — digantikan `AudioPlayer`                                   |
| SettingsCard          | Settings         | FontSizeSetting / LanguageSetting / ContrastSetting / CacheManagement |
| LanguageSetting       | Settings         | —                                                                       |
| ReciterSelector       | Settings         | —                                                                       |
| BottomNavigation      | Shared           | —                                                                       |
| BottomSheet           | Shared           | —                                                                       |
| OfflineStatusBadge    | Offline          | OfflineIndicator                                                        |
| ConnectionIndicator   | Offline          | OfflineIndicator (subset)                                               |
| SurahOfflineDownload  | Offline          | Unduh audio per surat — hanya saat online (`docs/30`)                   |
| OfflineBanner         | Offline          | —                                                                       |
| EmptyState            | Shared           | —                                                                       |
| Logo / LogoWithText   | Shared           | Brand mark (lihat `branding/logo-guidelines.md`)                        |
| HomeFooter            | Shared           | Footer kredit Beranda — `components/home-footer.tsx`                  |
| HomeInvites           | Beranda          | Satu kartu ajakan yang bisa ditutup — `docs/66` §6.3                  |

---

# 1. ContinueReadingCard

## Purpose

CTA utama Home Screen.

Memungkinkan user melanjutkan bacaan terakhir.

CTA ini harus visually lebih dominan daripada Search, Filter, dan Surah List.

---

## Props

```ts
interface ContinueReadingCardProps {
  surahNumber: number
  surahName: string

  currentAyah: number

  lastReadAt?: Date
}
```

---

## States

### Default

```text
Lanjutkan Bacaan Terakhir

Al-Ikhlas • Ayat 3

[Lanjutkan]
```

### Empty

```text
Belum ada bacaan terakhir.

Mulai dari surat favoritmu.
```

---

## Visual

```text
Background : White
Radius     : 16px
Shadow     : Medium
Padding    : 16px
CTA        : Emerald Solid Button
```

---

## Interaction

### Click Card / Button

```text
Buka Surah Detail
Scroll ke ayat terakhir
Deep link: /surah/[id]?ayah=[n]
```

---

## Important

```text
Tidak menampilkan progress bar.
Tidak menampilkan persentase.
Tidak menampilkan total ayat.

HanQuran bukan dashboard.
Continue Reading harus terasa
sebagai "Lanjutkan Membaca"
(posisi baca terakhir, bukan
progres hafalan), bukan
"Lihat Progress".
```

---

# 2. SearchInput

## Purpose

Mencari surat di Home Screen.

---

## Props

```ts
interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}
```

---

## Visual

```text
Height      : 48px
Radius      : 12px
Background  : White
Border      : Gray-200
Placeholder : "Cari surat..."
```

---

## Behavior

```text
Filter Surah List secara live.

Tidak membuka halaman baru.
```

---

# 3. FavoriteFilter

## Purpose

Filter daftar surat di Home.

---

## Values

```text
Semua
Favorit
```

Default:

```text
Semua aktif
```

---

## Visual

```text
Komponen : Chip
Radius   : Pill (999px)
```

### Default

```text
Background : White
Border     : Gray-200
Text       : Primary
```

### Active

```text
Background : Emerald
Text       : White
```

---

## Important

```text
Favorit adalah filter.

Bukan section.
Bukan kategori.
Bukan halaman terpisah.

Memilih "Favorit" mengganti
isi list, tidak berpindah route.
```

---

# 4. SurahCard

## Purpose

Menampilkan ringkasan surat pada Home. Di Beranda, dipakai melalui **`LazySurahCard`** — kartu selalu ada di HTML (SSR/SEO, `docs/36` §3); kartu di luar viewport dilewati browser lewat `content-visibility: auto` + `contain-intrinsic-size` (bukan `IntersectionObserver`).

---

## Props

Sesuai `components/surah-card.tsx`:

```ts
interface SurahCardProps {
  number: number
  arabicName: string
  englishName: string
  meaning: string
  /** Arti `id` + `en` untuk paint pertama (docs/21 F8). */
  meaningTranslations?: LocalePair
  ayahCount: number
  type: 'Meccan' | 'Medinan'
  isFavorited?: boolean
  onToggleFavorite?: () => void
}
```

`isFavorited` di Beranda **wajib** diturunkan dari slice `favorites` yang di-subscribe (`useUserStore((s) => s.favorites)`), bukan dari `isFavorite()` — fungsi itu membaca state live via `get()` saat hidrasi dan memicu hydration mismatch ikon hati (perbaikan 2 Nov 2026, `docs/18` Phase 12b).

---

## Visual

```text
Background : White
Radius     : 16px
Border     : Gray-200
Padding    : 16px
Gap        : 12px antar card
```

Konten:

```text
Nama Surat
Arti
Jumlah Ayat
Makkiyah / Madaniyah
FavoriteButton
```

---

## Interaction

### Click Card

```text
Buka Surah Detail
```

### Click Favorite

```text
Toggle Favorite
Tidak ikut membuka surat
```

Tap target favorite tidak boleh
mengganggu tap target card.

### Struktur DOM (aksesibilitas)

Tautan kartu dan tombol favorit adalah **saudara**, bukan bersarang:

```text
div.relative (motion: hover/tap, tabIndex=-1)
├─ a  → /surah/[id]   (seluruh isi kartu + chevron)
└─ button[aria-label] (favorit, posisi absolute kanan atas)
```

- `<button>` di dalam `<a>` dilarang (HTML tidak valid, tab stop ganda).
- Pembungkus motion memakai `tabIndex={-1}` agar `whileTap` tidak menambah tab stop.
- Fokus keyboard ditandai `focus-within:ring` pada kartu.

---

# 5. FavoriteButton

## Purpose

Menandai surat sebagai favorit.

---

## Props

```ts
interface FavoriteButtonProps {
  active: boolean
  onToggle: () => void
}
```

---

## States

### Inactive

```text
Icon  : ☆
Color : Gray-400
       (#9CA3AF)
```

### Active

```text
Icon  : ★
Color : Guidance Gold
       (#FBBF24)
```

---

## Animation

Duration:

```text
150ms
```

Type:

```text
Scale 0.98 → 1
Fade
```

---

## Important

```text
Jangan menggunakan ikon hati (♡ / ❤️).

Favorit di HanQuran selalu menggunakan
bintang dengan warna Guidance Gold,
selaras dengan Design System.
```

---

# 6. SurahMetaHeader

## Purpose

Menampilkan metadata surat pada Surah Detail.

---

## Props

```ts
interface SurahMetaHeaderProps {
  surahName: string

  ayahCount: number

  revelationType: RevelationType

  connectionStatus: ConnectionStatus

  isFavorite: boolean
}
```

---

## Visual

```text
Alignment : Center
```

Konten:

```text
Nama Surat
Jumlah Ayat • Makkiyah / Madaniyah
OfflineStatusBadge
FavoriteButton
```

---

## Important

```text
Header surat tidak boleh
mengalahkan teks ayat.

Tipografi metadata gunakan
Body S atau Caption.
```

---

# 7. VerseDisplayControls

> **Alias legacy di kode:** `ActionBar`. Spesifikasi UX final: `docs/22-verse-display-controls.md`.

## Purpose

Baris kontrol tampilan ayat di Surah Detail — **selalu terlihat** langsung di bawah header surat.

Tiga kontrol dalam satu baris horizontal dengan hierarki visual setara:

```text
[✓ Terjemahan] [○ Transliterasi] [🎯 Fokus]
```

Tidak disembunyikan di bottom sheet, overflow menu, dialog pengaturan, atau layar sekunder.

---

## Props

```ts
interface VerseDisplayControlsProps {
  translationOn: boolean
  transliterationOn: boolean
  onToggleTranslation: () => void
  onToggleTransliteration: () => void
  onEnterFocusMode: () => void
}
```

---

## Layout

```text
Horizontal — satu baris
Gap antar item : 12px
Equal visual hierarchy
Mobile-first; tablet/desktop susunan sama
```

Konten (urutan kiri → kanan):

```text
TranslationToggle
TransliterationToggle
FocusModeButton
```

---

## Visual

```text
Padding         : 12px horizontal, 8px vertical
Background      : Transparent
Gap antar item  : 12px
Min tap target  : 44px
```

---

## Important

```text
Toggle Terjemahan dan Transliterasi
mengubah preferensi global (Dexie settings),
bukan preferensi per-surat.

Mode Fokus tidak mengubah state
Terjemahan atau Transliterasi.
```

---

# 8. TranslationToggle

## Purpose

Menampilkan atau menyembunyikan terjemahan ayat.

Bagian dari `VerseDisplayControls` — tidak berdiri sendiri di Pengaturan.

Bersifat global mengikuti `settings.translationVisible`.

---

## Props

```ts
interface TranslationToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
}
```

---

## States

### OFF

```text
Label : "○ Terjemahan"
```

### ON

```text
Label : "✓ Terjemahan"
Accent: Emerald (aktif)
```

---

## Important

```text
Toggle di Surah Detail
mengubah preferensi global,
bukan preferensi per-surat.

Urutan render saat ON:
Arab → Transliterasi (jika ON) → Terjemahan
```

---

# 8b. TransliterationToggle

## Purpose

Menampilkan atau menyembunyikan transliterasi ayat.

Bagian dari `VerseDisplayControls`.

Bersifat global mengikuti `settings.transliterationVisible`.

---

## Props

```ts
interface TransliterationToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
}
```

---

## States

### OFF

```text
Label : "○ Transliterasi"
```

### ON

```text
Label : "✓ Transliterasi"
Accent: Emerald (aktif)
```

---

## Important

```text
Independen dari toggle Terjemahan.
Saat OFF, teks Arab tetap terlihat.

Urutan render saat ON (dengan terjemahan):
Arab → Transliterasi → Terjemahan
```

---

# 8c. FocusModeButton

## Purpose

Membuka Mode Fokus (`/focus/[id]?ayah=`).

Bagian dari `VerseDisplayControls`.

---

## Props

```ts
interface FocusModeButtonProps {
  onClick: () => void
}
```

---

## Visual

```text
Label : "🎯 Fokus"
```

---

## Important

```text
Hanya mengubah layout baca (navigasi route).
Tidak mengubah translationVisible
atau transliterationVisible.
```

---

# 9. AyahCard

## Purpose

Menampilkan ayat pada Surah Detail.

---

## Props

```ts
interface AyahCardProps {
  ayahNumber: number

  arabicText: string

  transliteration?: string

  translation?: string

  showTransliteration: boolean

  showTranslation: boolean

  isActive: boolean

  isCompleted: boolean
}
```

---

## Content Order

Saat beberapa layer aktif, urutan render **wajib**:

```text
1. Arabic
2. Transliteration (jika showTransliteration)
3. Translation (jika showTranslation)
```

Konsisten di Surah Detail dan Focus Mode. Lihat `docs/22-verse-display-controls.md`.

---

## Visual

```text
Radius  : 16px
Padding : 16px
Gap     : 16px antar card
```

---

## States

### Default

```text
Background : White
Border     : Gray-200
```

### Active

```text
Background : Emerald-50
Border     : Emerald-500
Prefix     : ▶ Ayat N
```

### Completed

```text
Background : Emerald-50
Border     : Transparent
Text       : Emerald
Prefix     : ✓ Ayat N
```

---

## Interaction

### Click

```text
Set Active Ayah
Play Audio dari ayat tersebut
```

---

# 10. AyahWordHighlight — ❌ digantikan `QuranAyahText` / `LiveQuranAyahText` (`docs/37`)

## Purpose

Menampilkan highlight kata yang sedang dibaca oleh audio.

Digunakan pada:

* Surah Detail
* Focus Mode

Komponen ini menjadi inti pengalaman hafalan HanQuran.

---

## Props

```ts
interface AyahWordHighlightProps {
  word: string

  isActive: boolean
}
```

---

## States

### Default

```text
Background : Transparent
Text       : Primary (#111827)
```

### Highlighted

```text
Background : #D1FAE5
Text       : #065F46
Radius     : 8px
```

---

## Animation

Duration:

```text
200ms
```

Type:

```text
Fade Transition
```

Easing:

```text
ease-out
```

---

## Important

```text
Jangan menggunakan:

- Blink
- Pulse
- Flash
- Bounce

Highlight harus terasa halus
dan tidak mengganggu hafalan.
```

---

## Usage Example

```text
قُلْ هُوَ ٱللَّهُ أَحَدٌ

[قُلْ] ← aktif
هُوَ
ٱللَّهُ
أَحَدٌ
```

---

# 11. AudioPlayer

## Purpose

Player utama HanQuran.

Komponen inti aplikasi.

Sticky di bagian bawah pada mobile.

---

## Props

```ts
interface AudioPlayerProps {
  surahId: number
  currentAyah: number
  reciterId?: string
  onPrevious?: () => void
  onNext?: () => void
  onTogglePlay?: () => void
  isPreviousDisabled?: boolean
  isNextDisabled?: boolean
  toolbarStart?: ReactNode // RepeatSelector inline
}
```

State playback dibaca dari `useAudio()` di dalam komponen.

---

## Container

```text
Background : White
Border Top : Gray-200
Shadow     : Medium
Min Height : ~112px (progress + transport + repeat inline)
Position   : fixed bottom (mobile & focus)
```

---

## Layout

```text
Baris 1 — Progress (full width, seekable)
Baris 2 — toolbarStart (kiri) + transport ⏮ ▶/⏸ ⏭ (kanan)
```

`toolbarStart` pada Surah Detail dan Focus Mode berisi `RepeatSelector variant="inline"`.

---

## Controls

Urutan transport (kanan):

```text
Previous
Play / Pause
Next
```

Play / Pause:

```text
Lebih besar dibanding kontrol lain.
```

Pada Focus Mode, `isPreviousDisabled` / `isNextDisabled` mengikuti `docs/29-murotal-mode-spec.md` §7.2 (tidak wrap).

### Previous / Next

- **Murotal OFF:** hanya dalam surat; disabled di ayat pertama (prev) atau terakhir (next).
- **Murotal ON:** prev dari ayat 1 → surat sebelumnya ayat terakhir; next dari ayat terakhir → surat berikutnya ayat 1.

---

## Progress

```text
Track    : Gray-200
Progress : Emerald
Height   : 6px (4px di short-landscape)
Radius   : 999px
Seekable : true
```

### Mode offline (audio)

Selaras `docs/30-offline-behavior-spec.md` §4.2:

| Kondisi | Perilaku |
|---------|----------|
| Offline + audio surat **belum** disimpan | Play/Pause & seek **disabled**; tap Play → toast |
| Offline + audio **sudah** disimpan | Normal |
| Online | Normal (stream CDN; cache jika pernah diunduh) |

Navigasi prev/next ayat **tetap aktif** untuk membaca meski Play disabled.

---

## Repeat Region

Posisi:

```text
Inline di baris transport (kiri), bukan kartu mengambang
```

Konten `toolbarStart`:

```text
RepeatSelector (variant="inline")
  ├── Select jumlah (🥚 1x … ♾️)
  ├── RepeatProgressBadge (x/y) — saat sesi repeat aktif
  └── Settings Button (⚙) → RepeatSettingsDialog
```

`RepeatProgressBadge` menampilkan fraksi **pengulangan ke berapa / target** (mis. `2/5`, `3/∞`). Tampil saat `runtime.isActive` dari `useSurahRepeatPlayback` (`showRepeatProgress`).

`RepeatStatus` (panel/dialog) memakai badge yang sama; **tidak** ada kartu status terpisah di chrome bawah.

Konstanta scroll: `lib/surah-detail-chrome.ts` (`SURAH_DETAIL_MIN_SCROLL_INSET` ≈ 136px, `READING_COMFORT_GAP` 16px). Pengukuran aktual via `useSurahDetailBottomInset`.

---

## States

### Playing

```text
Pause Button visible
```

### Paused

```text
Play Button visible
```

---

# 12. RepeatSelector

## Purpose

Menampilkan dan memilih jumlah repeat aktif.

Membuka `RepeatSettingsDialog` untuk konfigurasi lanjutan (target, range, preview).

---

## Props

```ts
interface RepeatSelectorProps {
  count: RepeatCount
  isActive?: boolean
  statusProps?: RepeatStatusProps
  onOpenSettings?: () => void
  onCountChange?: (count: RepeatCount) => void
  bottomChromeHeight?: number
  variant?: 'panel' | 'inline' // default: 'panel'
}
```

### Variant

| Variant | Pemakaian |
|---------|-----------|
| `inline` | **Produksi** — di `AudioPlayer.toolbarStart` (Surah Detail & Focus Mode) |
| `panel` | Legacy / dokumentasi — kartu vertikal (tidak dipakai di halaman surat) |

---

## Values

Setiap nilai memiliki ikon child-friendly:

```text
🥚 1x
🐣 3x
🐥 5x
🐤 10x
🦜 25x
🦅 50x
♾️ Infinite
```

3x ditambahkan 19 Nov 2026 untuk hafalan bertahap yang lebih ringan; ikon 1x menjadi 🥚 agar urutan tetap tumbuh (telur → menetas → anak ayam). Dialog pengulangan memakai grid 4 kolom. Pembaca layar membaca angka ("5 kali"), bukan label "5x" atau nama emoji.

Label utama selalu memakai
ikon + angka.

---

## Visual

### Inline (default produksi)

```text
Select trigger : h-9, min-w ~5.5rem
Settings (⚙)   : p-2, di samping select
```

Format:

```text
[ 🐥 5x ▼ ] [ 2/5 ] [ ⚙ ]
```

| Elemen | Keterangan |
|--------|------------|
| Select | Target jumlah repeat (preset) |
| Badge `x/y` | `RepeatProgressBadge` — hanya saat `isActive` + `statusProps` |
| ⚙ | Buka `RepeatSettingsDialog` |

**x** = siklus saat ini (`getDisplayCycle` dari `RepeatEngine`). **y** = target (`repeatCount`; `∞` jika infinite).

### Panel (legacy)

```text
Height : 40px (pill select)
Label  : "Repeat" + settings di header kartu
```

---

## Interaction

### Click

```text
Open RepeatSettingsDialog
```

---

## Important

```text
Ikon harus tetap terasa hangat
untuk anak, tanpa membuat UI
terkesan seperti game.

Repeat selector tidak boleh
disembunyikan di menu dalam.
```

---

# 13. RepeatSettingsDialog

## Purpose

Konfigurasi repeat.

Desktop:

```text
Dialog
```

Mobile:

```text
Bottom Sheet
```

---

## Props

```ts
interface RepeatSettingsDialogProps {
  repeatCount: RepeatCount

  targetType: RepeatTarget

  fromAyah?: number
  toAyah?: number

  onApply: (config: {
    repeatCount: RepeatCount
    targetType: RepeatTarget
    fromAyah?: number
    toAyah?: number
  }) => void
}
```

---

## Layout Order

Urutan field mengikuti wireframe:

```text
1. Repeat Count
2. Target
3. (Conditional) Range Inputs
4. Tombol Terapkan
```

---

## Repeat Count

```text
○ 🥚 1x
○ 🐣 3x
● 🐥 5x
○ 🐤 10x
○ 🦜 25x
○ 🦅 50x
○ ♾️ Infinite
```

---

## Target

### Current Ayah

```text
● Ayat Aktif
```

### Ayah Range

```text
○ Rentang Ayat
```

Field tambahan (muncul saat Range dipilih):

```text
Dari Ayat   [ 1 ]
Sampai Ayat [ 5 ]
```

### Entire Surah

```text
○ Surat Ini
```

---

## Preview

### Current Ayah

```text
Ayat 2 • 5x
```

### Range

```text
Ayat 1-5 • 10x
```

### Surah

```text
Al-Fatihah • 5x
```

---

## Action

```text
[ Terapkan ]
```

---

## Important

```text
Repeat Count diletakkan di atas
Target agar user pertama-tama
memilih "berapa kali", baru
"apa yang diulang".

Urutan ini mengikuti
08-ui-ux-wireframe.md.
```

---

# 14. RepeatStatus

## Purpose

Menampilkan status repeat yang sedang aktif — konteks target (ayat/range/surat) dan **fraksi progress x/y**.

Di chrome bawah (inline), fraksi ditampilkan oleh `RepeatProgressBadge` di dalam `RepeatSelector`. Komponen ini dipakai di variant `panel` dan preview dialog.

---

## Props

```ts
interface RepeatStatusProps {
  targetType: RepeatTarget
  repeatCount: RepeatCount
  currentCycle: number
  activeAyah: number
  totalAyahs: number
  rangeFrom?: number
  rangeTo?: number
  surahName: string
  className?: string
}
```

---

## Visual

```text
Prefix : 🟢
Badge  : RepeatProgressBadge (x/y) — kanan atas kartu
Detail : ayat aktif / posisi dalam surat
```

---

## Examples

### Current Ayah

```text
🟢 Ayat Aktif                    2/5
Sedang di Ayat 3
```

### Range

```text
🟢 Rentang Ayat 1-5                1/2
Sedang di Ayat 3
```

### Entire Surah

```text
🟢 Surat Al-Ikhlas               2/3
Sedang di Ayat 2 dari 4
```

---

# 15. RepeatProgressBadge

## Purpose

Label ringkas progress repeat **current / target** di audio bar dan `RepeatStatus`.

## Props

```ts
interface RepeatProgressBadgeProps {
  current: number
  total: RepeatCount
  className?: string
}
```

## Visual

```text
Background : emerald-100
Text       : emerald-800, 11px, tabular-nums
Format     : 2/5 | 3/∞
```

## Helper

`lib/repeat-progress.ts` — `formatRepeatProgressLabel(current, total)`

## i18n

`repeat.progressAriaLabel` — "{current} dari {total}" (screen reader)

---

# 16. FocusModeScreen

## Purpose

Mode hafalan tanpa distraksi.

Quran text mengisi sebagian besar layar.

---

## Props

```ts
interface FocusModeScreenProps {
  surahName: string
  currentAyah: number
  totalAyahs: number

  arabicText: string
  transliteration?: string
  translation?: string
  showTransliteration: boolean
  showTranslation: boolean

  repeatTarget: RepeatTarget
  repeatCount: RepeatCount

  onExit: () => void
}
```

---

## Content Order

Mengikuti preferensi dari `VerseDisplayControls` / Dexie settings:

```text
Arabic
↓ Transliteration (jika showTransliteration)
↓ Translation (jika showTranslation)
```

> Mode Fokus mengubah **cara** ayat disajikan, bukan konten yang ditampilkan. Lihat `docs/22-verse-display-controls.md`.

---

## Visible Elements

```text
Top Bar (Keluar + Ayat N / Total)

Quran Text (48px / 56px, mengikuti settings.fontSize)

AudioPlayer (fixed bottom, identik Surah Detail)
  └── toolbarStart: RepeatSelector (inline)
```

> Navigasi ayat **tidak** memakai tombol teks terpisah — ikon prev/next di `AudioPlayer`. Tidak ada blok repeat terpisah atau teks hint sinkronisasi.

---

## Hidden Elements

```text
Search
Surah List
Settings Groups
VerseDisplayControls
BottomNavigation
Sidebar / Widget
Dekorasi besar
```

---

## Visual

```text
Background : Warm White / Subtle Emerald Tint
Alignment  : Center
```

---

## Important

```text
Tombol Keluar harus selalu
mudah ditemukan.

State Terjemahan dan Transliterasi
dipertahankan dari Surah Detail —
tidak di-reset saat masuk/keluar Fokus.

Tidak ada animasi besar
saat teks Arab terlihat.
```

---

# 17. FocusModePlayer — 🗑️ dihapus (digantikan AudioPlayer)

> **Status: Legacy / tidak dipakai.** Focus Mode (`app/focus/[id]/page.tsx`) memakai `AudioPlayer` + `RepeatSelector variant="inline"` langsung. File `components/focus-mode-player.tsx` dapat dihapus di refactor berikutnya.

## Purpose

Sebelumnya: player khusus Focus Mode. Sekarang digantikan pemakaian `AudioPlayer` bersama `useSurahRepeatPlayback`.

---

## Props (referensi file legacy)

```ts
interface FocusModePlayerProps {
  isPlaying: boolean
  progress: number
  onPlayPause: () => void
  onPrevious?: () => void
  onNext?: () => void
  isPreviousDisabled?: boolean
  isNextDisabled?: boolean
}
```

---

## Pengganti (implementasi aktual)

```text
AudioPlayer
  ref={audioRef}
  toolbarStart={<RepeatSelector variant="inline" ... />}
  isPreviousDisabled={activeAyah <= 1}
  isNextDisabled={activeAyah >= totalAyahs}
```

Padding bawah konten: `useSurahDetailBottomInset`.

---

# 18. SettingsCard

## Purpose

Kelompok pengaturan.

Setiap pengaturan menjadi card sendiri.

---

## Visual

```text
Background : White
Radius     : 16px
Padding    : 16px
```

---

## Section Order

Mengikuti urutan wireframe:

```text
1. Bahasa Aplikasi
2. Reciter
3. Playback
4. Ukuran Teks Arab
5. Kontras Tinggi
6. Offline & Penyimpanan
7. Aksesibilitas
8. Navigasi Cara Pakai  →  `/settings/help`, Tentang HanQuran  →  `/settings/about`
```

> **Catatan:** Toggle Terjemahan dan Transliterasi **tidak** ada di Pengaturan — hanya di `VerseDisplayControls` pada Surah Detail (`docs/22-verse-display-controls.md`).

Layar **Tentang HanQuran** (`AboutPage`): metadata aplikasi, filosofi, credits, repository — `docs/26-about-screen-spec.md`.  
Bagian **Playback**: `docs/28-playback-settings.md`.

---

## Sections

### Bahasa Aplikasi

```text
SegmentedControl atau Select:
  Bahasa Indonesia (id)
  English (en)
```

- Label section & deskripsi dilokalisasi via `next-intl`
- Nilai disimpan: `settings.appLocale`
- Spesifikasi: `docs/21-i18n-and-locale.md`

### Ukuran Teks Arab

```text
[Kecil] [Sedang] [Besar]
```

### Reciter

```text
ReciterSelector
```

### Playback

```text
Ikuti Ayat yang Diputar    [ON / OFF]
Mode Murotal            [ON / OFF]
```

- Label & deskripsi dilokalisasi via `next-intl`
- Nilai disimpan: `settings.autoFollowPlayback` (default: `true`), `settings.murotalEnabled` (default: `false`)
- Spesifikasi perilaku: `docs/28-playback-settings.md`, `docs/29-murotal-mode-spec.md`

### Kontras Tinggi

```text
[ON / OFF]
```

### Offline & Penyimpanan

```text
Status offline / siap offline
Audio tersimpan : 24 MB
Data Quran      : Cached

Unduh Audio Otomatis    [ON / OFF]
Simpan otomatis audio ayat yang Anda putar.

[Bersihkan Cache]
```

- Toggle **Unduh Audio Otomatis**: `settings.autoDownloadOnPlay` (default: `false`)
- Spesifikasi perilaku: `docs/31-auto-download-audio-spec.md`

---

## Important

```text
Bahasa setting harus ramah
non-teknis.

Tombol "Bersihkan Cache" harus
meminta konfirmasi sebelum
menghapus.
```

---

# 19. ReciterSelector

## Purpose

Memilih qari.

---

## Props

```ts
interface ReciterSelectorProps {
  selectedReciter: string
  onChange: (reciter: string) => void
}
```

---

## Examples

```text
Misyari Rasyid Alafasy
Abdul Basit Abdus Samad
Saad Al-Ghamdi
```

---

## Visual

```text
Komponen : Dropdown
Format   : [ Misyari Alafasy ▼ ]
Height   : 44px
Radius   : 12px
```

---

# 20. BottomNavigation — 🗑️ dihapus (tidak dipakai di MVP)

## Purpose

Navigasi utama mobile.

V1 hanya berisi Home dan Settings.

---

## Props

```ts
interface BottomNavigationProps {
  activeRoute: "home" | "settings"
}
```

---

## Items

```text
Home
Settings
```

---

## Visual

```text
Background  : White
Border Top  : Gray-200
Height      : 64px
Active text : Emerald
Inactive    : Gray-400
```

---

## Important

```text
Tidak ada Profile.
Tidak ada Library.
Tidak ada Explore.
Tidak ada Achievements.

V1 hanya:
Home
Settings
```

---

# 21. BottomSheet

## Purpose

Container konfigurasi mobile.

---

## Visual

```text
Radius     : 24px 24px 0 0
Max Width  : 640px
Background : White
Shadow     : Large
```

---

## Usage

```text
RepeatSettingsDialog (mobile)
ReciterSelector (mobile)
Future Settings
```

---

## Behavior

```text
Slide up dari bawah.
Backdrop overlay.
Dapat ditutup dengan
swipe down atau tap backdrop.
```

---

# 22. OfflineStatusBadge

## Purpose

Menampilkan status koneksi dan cache pada area konten.

---

## Props

```ts
interface OfflineStatusBadgeProps {
  status: ConnectionStatus
}
```

---

## States

### Online

```text
● Online
Color : Emerald
```

### Offline Ready

```text
● Offline Ready
Color : Emerald
```

### Downloading

```text
⬇ Mengunduh Audio...
Color : Amber
```

### Download Failed

```text
⚠ Audio Belum Tersedia Offline
Color : Red (muted)
```

### Offline

```text
● Offline
Color : Gray
```

---

# 23. ConnectionIndicator

## Purpose

Status koneksi singkat di Home Header.

Subset dari OfflineStatusBadge.

---

## Props

```ts
interface ConnectionIndicatorProps {
  status: Extract<
    ConnectionStatus,
    "online" | "offline_ready" | "offline"
  >
}
```

---

## States

```text
● Online
● Offline Ready
● Offline
```

---

## Important

```text
ConnectionIndicator hanya menampilkan
3 state ringkas pada header.

State "downloading" dan
"download_failed" ditampilkan oleh
OfflineStatusBadge di konten surat,
bukan di header.
```

---

# 24. SurahOfflineDownload

## Purpose

Unduh **audio** seluruh ayat satu surat untuk pemakaian offline. **Bukan** unduh teks Quran — teks sudah di-cache SW dari `public/data/*`.

Spesifikasi perilaku: `docs/30-offline-behavior-spec.md` §4.1.

---

## Props

```ts
interface SurahOfflineDownloadProps {
  surahId: number
  ayahCount: number
  reciterId: string
  className?: string
}
```

---

## Visibility Rules

| Kondisi | Tampilan |
|---------|----------|
| `connectionStatus === 'online'` && `!isOfflineReady` | Tombol **Simpan Offline** + progres |
| `connectionStatus === 'online'` && unduh gagal | Pesan error + tombol retry |
| `isOfflineReady` (manifest `ready` **atau** seluruh ayat di cache — `docs/31`) | **Tidak dirender** (badge di `SurahDetailHeader`) |
| `connectionStatus === 'offline'` | **Tidak dirender** |

```text
PENTING: Jangan tampilkan tombol disabled saat offline.
Sembunyikan seluruh komponen.
```

---

## States

### Mengunduh

```text
⬇ Mengunduh… 12/7 ayat
Progress aria-live polite
```

### Gagal

```text
⚠ Gagal menyimpan. Coba lagi.
role="alert"
```

---

## Placement

Surah Detail — di bawah header, di atas `VerseDisplayControls`.

---

# 25. OfflineBanner — 🚫 belum ada

## Purpose

Memberi tahu user saat aplikasi
sedang berjalan dari cache penuh.

Muncul satu kali per sesi.

---

## Props

```ts
interface OfflineBannerProps {
  visible: boolean
  onDismiss: () => void
}
```

---

## Visual

```text
Background : Gray-50
Border     : Gray-200
Padding    : 12px 16px
Text       : Secondary
Radius     : 12px
```

---

## Content

```text
Offline • Menampilkan data tersimpan
```

---

## Important

```text
Banner harus ringkas.

Tidak boleh terlihat panik
atau menyalahkan user.
```

---

# 26. EmptyState

## Purpose

Tampilan saat belum ada data.

---

## Props

```ts
interface EmptyStateProps {
  variant: "favorites_empty" | "last_read_empty"
  onAction?: () => void
}
```

---

## Variants

### Favorites Empty

```text
Icon : ☆ outline
Title: Belum ada surat favorit.
Body : Tandai surat yang sering
       dihafal agar lebih cepat
       dibuka.
```

### Last Read Empty

```text
Icon : Buku
Title: Belum ada bacaan terakhir.
Body : Mulai dari surat favoritmu.
```

---

## Visual

```text
Alignment : Center
Padding   : 32px
Icon size : 48px
Text      : Secondary
```

---

## Important

```text
Empty state tidak boleh
menggunakan ilustrasi besar
yang mengalihkan fokus.
```

---

# 27. Logo / LogoWithText

## Purpose

Brand mark resmi HanQuran. Memastikan identitas visual konsisten pada
header, splash, favicon, dan area lain yang menampilkan brand.

Sumber aset & aturan visual mengikuti `branding/logo-guidelines.md`.

---

## Props

```ts
interface LogoProps {
  // Tinggi logo dalam piksel. Default Logo = 40, LogoWithText = 56.
  // Minimum 24px (sesuai logo-guidelines.md).
  size?: number

  className?: string

  // Preload aset, dipakai pada header utama atau splash.
  priority?: boolean

  // Override alt text. Set "" untuk pemakaian dekoratif.
  alt?: string
}
```

---

## Variants

### Logo (icon-only)

```text
Aset      : /branding/logo.png
Konten    : Letter H + Open Mushaf + Light Star
Pemakaian : Favicon, header kompak, ruang sempit
```

### LogoWithText (icon + wordmark)

```text
Aset      : /branding/logo-with-text.png
Konten    : Icon + wordmark "HanQuran"
Pemakaian : Splash / loading, landing, dokumentasi
```

---

## Visual

```text
Aspect ratio  : Mengikuti aset asli (1536:1024)
Safe area     : 1× tinggi bintang (jangan tempatkan
                elemen lain di dalam area ini)
Minimum size  : 24px (digital), 32px (recommended)
Warna         : Gunakan aset asli; jangan ubah warna
Modifikasi    : Tidak boleh diputar, di-shadow, di-outline,
                atau diberi efek 3D
```

---

## Integration Points

```text
Home Header        → Logo size 40
Settings Header    → Logo size 24
app/loading.tsx    → LogoWithText size 72
Favicon (layout)   → /branding/logo.png
Home Footer        → Logo size 28
```

---

# 28. HomeFooter

## Purpose

Footer kredit di bagian bawah Beranda. Menampilkan identitas aplikasi,
pembuat, tautan media sosial, dan organisasi induk — compact dan selaras
dengan calm interface.

---

## Props

Tidak ada props publik (komponen tanpa konfigurasi).

---

## Konten

| Elemen | Sumber |
|--------|--------|
| Nama aplikasi | `lib/app-about.ts` (`APP_NAME`) |
| Nama pembuat | `lib/app-about.ts` (`APP_AUTHOR_NAME`) |
| Threads | `APP_AUTHOR_THREADS_URL` |
| X | `APP_AUTHOR_X_URL` |
| Qolcore | `QOLCORE_URL` |

Teks UI via i18n namespace `home.footer.*`.

Nilai nama & tautan dapat diganti saat build lewat env `NEXT_PUBLIC_AUTHOR_NAME`, `NEXT_PUBLIC_AUTHOR_THREADS_URL`, `NEXT_PUBLIC_AUTHOR_X_URL`, `NEXT_PUBLIC_ORGANIZATION_URL` Tidak dipasang → bawaan; dikosongkan/`-`/tidak valid → bagian terkait **tidak dirender** (tautan, pemisah `·`, baris nama, baris organisasi). Lihat `docs/26` §4.5.

---

## Visual

```text
Layout      : Center, max-width compact
Card        : rounded-2xl, border primary/10
Background  : gradient halus primary → background
Logo        : 28px
Typography  : text-sm (judul), text-xs (kredit), text-[11px] (Qolcore)
Links       : text-primary, underline on hover
Animasi     : fade-in saat scroll (motion)
```

---

## Integration Points

```text
app/page.tsx  → setelah grid daftar surat, di dalam <main>
```

---

# 29. ThreadsGate

> **Digantikan sejak 0.7.0** oleh kartu ajakan yang bisa ditutup di Beranda (`docs/66` §5). Bagian ini disimpan sebagai riwayat.

## Purpose

Overlay sekali di peluncuran: mengajak pengguna membuka Threads pembuat, lalu lanjut ke hafalan. **Gimmick pemasaran**, bukan verifikasi follow. Spek lengkap: `docs/34-threads-gate-spec.md`.

## Props

Tidak ada props publik. State dari `hooks/use-threads-gate.ts`.

## Konten

| Elemen | Sumber |
|--------|--------|
| URL Threads | `lib/app-about.ts` (`APP_AUTHOR_THREADS_URL`, dapat diganti env `NEXT_PUBLIC_AUTHOR_THREADS_URL`) — sama dengan HomeFooter |
| Handle di teks | `APP_AUTHOR_THREADS_HANDLE` — diturunkan dari path URL (`/@nama`), fallback `APP_AUTHOR_NAME` |
| Teks UI | i18n `threadsGate.*` (`body` memakai token `{handle}`) |
| Logo | `Logo` size 40 |

## Perilaku

- Tampil jika `localStorage` kunci `hanquran:threads-gate-completed` kosong
- Tombol **Buka Threads** membuka URL di konteks baru
- Tombol **Lanjut** disabled selama **5 detik** setelah Threads diketuk, lalu aktif (tidak menunggu kembali; tanpa hitung mundur)
- Tidak ada tombol close / dismiss backdrop
- Mount global di `AppProviders` (semua rute)

## Visual

```text
Primitive   : overlay kustom (`role="dialog"`), bukan Dialog Base UI
Backdrop    : `bg-black/40`
Tombol      : tinggi 44px (docs/09)
Lanjut      : secondary, disabled 5 detik setelah Threads, lalu enabled
```

## Integration Points

```text
components/providers/app-providers.tsx  → mount di samping PwaSplashDismisser
lib/threads-gate.ts                     → get/set localStorage
```

---

# Component Priority

## Core Components

Komponen yang menentukan pengalaman hafalan inti.

```text
AyahCard
AyahWordHighlight
AudioPlayer
RepeatSelector
RepeatSettingsDialog
RepeatStatus
FocusModeScreen
FocusModePlayer
```

---

## Secondary Components

Komponen pendukung pengalaman utama.

```text
ContinueReadingCard
SearchInput
SurahCard
SurahMetaHeader
VerseDisplayControls
TranslationToggle
TransliterationToggle
FocusModeButton
FavoriteButton
FavoriteFilter
SettingsCard
ReciterSelector
```

---

## Utility Components

Komponen sistemik dan layout dasar.

```text
BottomNavigation
BottomSheet
HomeFooter
ThreadsGate
OfflineStatusBadge
ConnectionIndicator
OfflineBanner
EmptyState
```

---

# Design Authority

Saat terjadi konflik antar dokumen,
gunakan urutan berikut:

```text
1. 08-ui-ux-wireframe.md
2. 09-design-system.md
3. 10-high-fidelity-ui.md
4. 11-v0-master-prompt.md
5. 12-component-spec.md (dokumen ini)
```

Component Spec tidak boleh
menambah fitur yang tidak
terdefinisi di wireframe atau
high-fidelity UI.

---
