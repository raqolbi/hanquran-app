'use client';

import { VerseLinkRow } from '@/components/verse-link-row';
import { LocaleText } from '@/components/shared/locale-text';
import { getLocalePair } from '@/lib/locale-text';
import { JUZ_STARTS } from '@/lib/quran-meta/juz-starts';
import type { SurahSummary } from '@/services/quran';

/** Daftar 30 juz di Beranda (`docs/66` §2.3). */
export function JuzList({ surahs }: { surahs: SurahSummary[] }) {
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
      {JUZ_STARTS.map(([surahId, ayah], index) => {
        const juz = index + 1;
        const surah = surahs.find((item) => item.number === surahId);
        const name = surah?.latinNames ?? {
          id: surah?.englishName ?? '',
          en: surah?.englishName ?? '',
        };
        return (
          <VerseLinkRow
            key={juz}
            surahId={surahId}
            ayah={ayah}
            leading={juz}
            title={<LocaleText pair={getLocalePair('jump', 'juzLabel', { juz })} />}
            subtitle={
              <LocaleText
                pair={{
                  id: getLocalePair('jump', 'juzFrom', { surah: name.id, ayah }).id,
                  en: getLocalePair('jump', 'juzFrom', { surah: name.en, ayah }).en,
                }}
              />
            }
          />
        );
      })}
    </div>
  );
}
