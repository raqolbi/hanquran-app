/**
 * Ayat pertama tiap juz (30 juz).
 *
 * Sumber: Tanzil Quran Metadata 1.0 (https://tanzil.net/res/text/metadata/quran-data.js),
 * © 2008-2009 Tanzil.info, lisensi Creative Commons Attribution 3.0. Entri penutup
 * `[115, 1]` tidak disalin. Dicek terhadap berkas sumber 18 Nov 2026.
 */

/** Rujukan ayat `[surat, ayat]`. */
export type AyahTuple = readonly [surahId: number, ayah: number];

/** Indeks 0 = juz 1. */
export const JUZ_STARTS: readonly AyahTuple[] = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24],
  [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
  [9, 93], [11, 6], [12, 53], [15, 1], [17, 1],
  [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
  [29, 46], [33, 31], [36, 28], [39, 32], [41, 47],
  [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];
