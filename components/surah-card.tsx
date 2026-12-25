'use client';

import { Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { NativeAwareLink } from '@/components/native-aware-link';
import { LocaleText } from '@/components/shared/locale-text';
import { COMMON_LABEL_PAIRS, type LocalePair } from '@/lib/locale-text';
import { routes } from '@/lib/routes';

export interface SurahCardProps {
  number: number;
  arabicName: string;
  englishName: string;
  /** Nama Latin `id` (ejaan Indonesia) + `en` (Tanzil) untuk paint pertama. */
  latinNames?: LocalePair;
  meaning: string;
  /** Arti `id` + `en` untuk paint pertama (docs/21 F8). */
  meaningTranslations?: LocalePair;
  ayahCount: number;
  type: 'Meccan' | 'Medinan';
  isFavorited?: boolean;
  onToggleFavorite?: () => void;
  onClick?: () => void;
}

/**
 * Baris surat ringkas: ±72 dp, 7–8 surat per layar HP.
 * Nomor · nama Latin + arti · jumlah ayat · Makkiyah/Madaniyah dalam satu baris
 * (dipotong elipsis), nama Arab di kanan, favorit dengan target 44×44.
 */
export function SurahCard({
  number,
  arabicName,
  englishName,
  latinNames,
  meaning,
  meaningTranslations,
  ayahCount,
  type,
  isFavorited = false,
  onToggleFavorite,
}: SurahCardProps) {
  const t = useTranslations('common');
  const href = routes.surah(number);
  const namePair = latinNames ?? ({ id: englishName, en: englishName } satisfies LocalePair);
  const meaningPair =
    meaningTranslations ?? ({ id: meaning, en: meaning } satisfies LocalePair);

  // Tautan & tombol favorit SAUDARA, bukan bersarang (`<button>` di dalam `<a>`
  // tidak valid, urutan Tab ganda, dan bisa memicu hydration mismatch).
  return (
    <div className="relative rounded-xl border border-border bg-card transition-colors hover:border-primary/30 focus-within:ring-2 focus-within:ring-ring">
      <NativeAwareLink
        href={href}
        prefetch={false}
        className="flex min-h-[4.5rem] w-full items-center gap-3 rounded-xl py-3 pl-3 pr-14 text-left focus-visible:outline-none"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/10 bg-gradient-to-br from-primary/15 to-accent/15 text-sm font-bold tabular-nums text-primary">
          {number}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-foreground">
            <LocaleText pair={namePair} />
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            <LocaleText pair={meaningPair} /> · {ayahCount} <LocaleText pair={COMMON_LABEL_PAIRS.ayahs} /> ·{' '}
            <LocaleText pair={type === 'Meccan' ? COMMON_LABEL_PAIRS.meccan : COMMON_LABEL_PAIRS.medinan} />
          </span>
        </span>
        <span lang="ar" dir="rtl" className="shrink-0 text-xl leading-none text-foreground">
          {arabicName}
        </span>
      </NativeAwareLink>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite?.();
        }}
        className="absolute right-1 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-lg transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={isFavorited ? t('removeFavorite') : t('addFavorite')}
        aria-pressed={isFavorited}
      >
        <Heart
          size={20}
          aria-hidden="true"
          className={isFavorited ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}
        />
      </button>
    </div>
  );
}
