'use client';

import { motion } from 'motion/react';
import { ArrowLeft, ChevronDown, Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { NativeAwareLink } from '@/components/native-aware-link';
import { LocaleText } from '@/components/shared/locale-text';
import { COMMON_LABEL_PAIRS, getLocalePair } from '@/lib/locale-text';
import { routes } from '@/lib/routes';

const JUMP_LABEL = getLocalePair('jump', 'open');

interface SurahDetailHeaderProps {
  surahName: string;
  arabicName: string;
  ayahCount: number;
  type: 'Meccan' | 'Medinan';
  isFavorited?: boolean;
  isOfflineReady?: boolean;
  onToggleFavorite?: () => void;
  /** Membuka lembar "Ke ayat" (`docs/66` §2.2). */
  onJump?: () => void;
}

export function SurahDetailHeader({
  surahName,
  arabicName,
  ayahCount,
  type,
  isFavorited = false,
  isOfflineReady = false,
  onToggleFavorite,
  onJump,
}: SurahDetailHeaderProps) {
  const t = useTranslations('common');

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-background"
    >
      {/* Tombol kembali satu baris dengan judul, jadi tetap terlihat walau
          halaman langsung digulir ke ayat terakhir dibaca. */}
      <div className="max-w-3xl mx-auto px-4 pb-4 pt-3 short-landscape:py-2">
        <div className="mb-3 flex items-center gap-2 short-landscape:mb-0">
          <NativeAwareLink
            href={routes.home()}
            className="-ml-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-secondary"
            aria-label={t('backToSurahList')}
          >
            <ArrowLeft size={22} className="text-foreground" aria-hidden="true" />
          </NativeAwareLink>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-bold text-foreground short-landscape:text-lg">
              {surahName}
            </h1>
          </div>
          <p
            lang="ar"
            dir="rtl"
            className="shrink-0 text-2xl leading-none text-foreground short-landscape:text-lg"
          >
            {arabicName}
          </p>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onToggleFavorite}
            className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-secondary"
            aria-label={isFavorited ? t('removeFavorite') : t('addFavorite')}
            aria-pressed={isFavorited}
          >
            <Heart
              size={22}
              aria-hidden="true"
              className={`${
                isFavorited ? 'fill-red-500 text-red-500' : 'text-muted-foreground'
              }`}
            />
          </motion.button>
        </div>

        <div className="flex items-center gap-4 flex-wrap pl-11 short-landscape:hidden">
          <span className="text-sm text-muted-foreground">
            {ayahCount} <LocaleText pair={COMMON_LABEL_PAIRS.ayahs} />
          </span>
          <span className="text-sm text-muted-foreground">•</span>
          <span className="text-sm text-muted-foreground">
            <LocaleText
              pair={
                type === 'Meccan'
                  ? COMMON_LABEL_PAIRS.meccan
                  : COMMON_LABEL_PAIRS.medinan
              }
            />
          </span>
          {isOfflineReady && (
            <>
              <span className="text-sm text-muted-foreground">•</span>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <span className="text-sm text-foreground font-medium">
                  <LocaleText pair={COMMON_LABEL_PAIRS.offlineReady} />
                </span>
              </div>
            </>
          )}
          {onJump ? (
            <button
              type="button"
              onClick={onJump}
              className="relative ml-auto inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-sm font-medium text-foreground transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LocaleText pair={JUMP_LABEL} />
              <ChevronDown size={16} className="text-muted-foreground" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
