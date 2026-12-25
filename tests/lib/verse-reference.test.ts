import { beforeAll, describe, expect, it } from 'vitest';

import { JUZ_STARTS } from '@/lib/quran-meta/juz-starts';
import { SURAH_AYAH_COUNTS } from '@/lib/surah-ayah-counts';
import { juzStartsInSurah, parseVerseReference } from '@/lib/verse-reference';
import { readSurahListForServer } from '@/services/quran/server-surah';

let surahs: Awaited<ReturnType<typeof readSurahListForServer>> = [];
beforeAll(async () => {
  surahs = await readSurahListForServer();
});
const ref = (query: string) => parseVerseReference(query, surahs);

describe('JUZ_STARTS', () => {
  it('30 juz, urut mushaf, semua ayatnya ada', () => {
    expect(JUZ_STARTS).toHaveLength(30);
    JUZ_STARTS.forEach(([surahId, ayah], i) => {
      expect(ayah).toBeLessThanOrEqual(SURAH_AYAH_COUNTS[surahId - 1]!);
      if (i === 0) return;
      const [prevSurah, prevAyah] = JUZ_STARTS[i - 1]!;
      expect(surahId * 1000 + ayah).toBeGreaterThan(prevSurah * 1000 + prevAyah);
    });
  });

  it('awal juz di tengah surat', () => {
    expect(juzStartsInSurah(2)).toEqual([
      { juz: 2, ayah: 142 },
      { juz: 3, ayah: 253 },
    ]);
    // Juz 30 mulai di ayat 1, tidak perlu ditawarkan.
    expect(juzStartsInSurah(78)).toEqual([]);
  });
});

describe('parseVerseReference', () => {
  it.each([
    ['2:255', 2, 255],
    ['2 255', 2, 255],
    ['2.255', 2, 255],
    ['baqarah 255', 2, 255],
    ['Al-Baqarah 255', 2, 255],
    ['al baqarah: 255', 2, 255],
    ['QS. Al-Baqarah: 255', 2, 255],
    ['surat al-mulk ayat 5', 67, 5],
    ['yasin 12', 36, 12],
    ['ya sin 12', 36, 12],
    ['ali imran 10', 3, 10],
    ['an nas 1', 114, 1],
    ["an-naba' 40", 78, 40],
    ['fatihah 7', 1, 7],
    ['faatiha 7', 1, 7],
    ['kahfi 10', 18, 10],
    ['qaf 5', 50, 5],
  ])('%s', (query, surahId, ayah) => {
    expect(ref(query)).toEqual({ surahId, ayah });
  });

  it('juz', () => {
    expect(ref('juz 30')).toEqual({ surahId: 78, ayah: 1, juz: 30 });
    expect(ref('Juz3')).toEqual({ surahId: 2, ayah: 253, juz: 3 });
  });

  it.each(['', '2:999', '115:1', '2:0', 'juz 31', 'juz 0', 'baqarah', '255', 'a 5', 'al 5', 'xyz 3'])(
    'tidak menawarkan apa pun: "%s"',
    (query) => {
      expect(ref(query)).toBeNull();
    },
  );

  it('setiap nama surat (kedua ejaan) menunjuk ke surat itu sendiri', () => {
    const wrong = surahs.flatMap((s) =>
      [s.latinNames!.id, s.latinNames!.en]
        .filter((name) => {
          const found = ref(`${name} 1`);
          return found !== null && found.surahId !== s.number;
        })
        .map((name) => `${s.number} ${name}`),
    );
    expect(wrong).toEqual([]);
    const missing = surahs.filter((s) => ref(`${s.latinNames!.id} 1`) === null).map((s) => s.latinNames!.id);
    expect(missing).toEqual([]);
  });
});
