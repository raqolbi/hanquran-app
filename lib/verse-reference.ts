/**
 * Membaca rujukan ayat atau juz dari kolom cari Beranda (`docs/66` §2.3):
 * `2:255`, `baqarah 255`, `juz 30`. Rujukan yang tidak valid → `null`,
 * sehingga pencarian surat biasa tetap berjalan.
 */

import { JUZ_STARTS } from '@/lib/quran-meta/juz-starts';
import { normalizeSearchText } from '@/lib/surah-search';

export interface VerseReferenceSurah {
  number: number;
  englishName: string;
  latinNames?: { id: string; en: string };
  ayahCount: number;
}

export interface VerseReference {
  surahId: number;
  ayah: number;
  /** Terisi bila rujukannya juz. */
  juz?: number;
}

/** Awal juz yang jatuh di tengah surat ini (ayat 1 tidak perlu dilompati). */
export function juzStartsInSurah(surahId: number): { juz: number; ayah: number }[] {
  return JUZ_STARTS.flatMap(([id, ayah], index) =>
    id === surahId && ayah > 1 ? [{ juz: index + 1, ayah }] : [],
  );
}

const JUZ_QUERY = /^juz['’]?\s*(\d{1,2})$/i;
const NUMERIC_QUERY = /^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/;
const NAMED_QUERY = /^(.*?\p{L}[^\d]*?)[\s:.]*(\d{1,3})$/u;
/** Kata bantu di sekitar nama: "surat al-mulk ayat 5". */
const LEADING_WORDS = /^(?:qs\.?|surat|surah)\s+/i;
const TRAILING_WORDS = /\s+(?:ayat|ayah|verse)$/i;
/** Kata sandang di depan nama surat: Al-, An-, Ash-, … */
const ARTICLE = /^a[a-z]{1,2}[-\s]+/i;

const MIN_NAME_LETTERS = 3;

function nameVariants(raw: string): string[] {
  const full = normalizeSearchText(raw);
  const bare = normalizeSearchText(raw.trim().replace(ARTICLE, ''));
  return bare && bare !== full ? [full, bare] : [full];
}

/** Surat yang namanya paling cocok; `null` bila tidak ada atau meragukan. */
function findSurahByName(
  name: string,
  surahs: readonly VerseReferenceSurah[],
): VerseReferenceSurah | null {
  if ((name.match(/\p{L}/gu) ?? []).length < MIN_NAME_LETTERS) return null;
  const queries = nameVariants(name).filter((q) => q.length >= 2);

  const matching = (test: (candidate: string, query: string) => boolean) =>
    surahs.filter((surah) => {
      const candidates = [
        surah.englishName,
        ...(surah.latinNames ? [surah.latinNames.id, surah.latinNames.en] : []),
      ].flatMap(nameVariants);
      return queries.some((query) => candidates.some((c) => test(c, query)));
    });

  for (const test of [
    (c: string, q: string) => c === q,
    (c: string, q: string) => c.startsWith(q),
    // Ejaan dengan satu huruf tambahan di akhir: "kahfi" → Al-Kahf.
    (c: string, q: string) => c.length >= 4 && q.length === c.length + 1 && q.startsWith(c),
  ]) {
    const found = matching(test);
    if (found.length === 1) return found[0];
    if (found.length > 1) return null;
  }
  return null;
}

export function parseVerseReference(
  query: string,
  surahs: readonly VerseReferenceSurah[],
): VerseReference | null {
  const text = query.trim();
  if (!text) return null;

  const juzMatch = JUZ_QUERY.exec(text);
  if (juzMatch) {
    const juz = Number(juzMatch[1]);
    const start = JUZ_STARTS[juz - 1];
    return start ? { surahId: start[0], ayah: start[1], juz } : null;
  }

  const numeric = NUMERIC_QUERY.exec(text);
  const named = numeric ? null : NAMED_QUERY.exec(text);
  let surah: VerseReferenceSurah | null | undefined = null;
  let ayah = 0;

  if (numeric) {
    surah = surahs.find((item) => item.number === Number(numeric[1]));
    ayah = Number(numeric[2]);
  } else if (named) {
    const name = named[1].trim().replace(LEADING_WORDS, '').replace(TRAILING_WORDS, '');
    surah = findSurahByName(name, surahs);
    ayah = Number(named[2]);
  }

  if (!surah || ayah < 1 || ayah > surah.ayahCount) return null;
  return { surahId: surah.number, ayah };
}
