'use client';

import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { NativeAwareLink } from '@/components/native-aware-link';
import { routes } from '@/lib/routes';
import type { SurahSummary } from '@/services/quran';
import { useUserStore } from '@/stores/userStore';

interface ContinueReadingProps {
  surahId: number;
  surah: string;
  ayah: number;
  totalAyahs: number;
}

export function ContinueReading({
  surahId,
  surah,
  ayah,
  totalAyahs,
}: ContinueReadingProps) {
  const t = useTranslations('home');
  const progress = (ayah / totalAyahs) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="w-full"
    >
      {/* Ringkas ±1/4 layar, satu baris progres. */}
      <NativeAwareLink
        href={routes.surah(surahId, ayah)}
        className="block w-full rounded-2xl p-5 text-left transition-shadow duration-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{
          background: 'linear-gradient(135deg, #F5E6D3 0%, #E8D9C6 100%)',
        }}
        aria-label={t('continueReadingAria', { surah, ayah })}
      >
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#1F7F73]">
          {t('continueMemorization')}
        </p>
        <div className="flex items-center justify-between gap-3">
          <h2 className="min-w-0 truncate text-2xl font-bold text-[#1A1A1A]">{surah}</h2>
          <ArrowRight className="size-5 shrink-0 text-[#1A1A1A]" aria-hidden="true" />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#D4C4B0]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, #2D9B8C 0%, #1FB8A8 100%)',
              }}
            />
          </div>
          <p className="shrink-0 text-sm text-[#4A4A4A]">
            {t('memorizedProgress', { current: ayah, total: totalAyahs })}
          </p>
        </div>
      </NativeAwareLink>
    </motion.div>
  );
}

/** Kartu Lanjutkan Membaca — hanya tampil jika `lastRead` tersedia di Dexie. */
export function ContinueReadingSection({
  surahs,
}: {
  surahs: SurahSummary[];
}) {
  const lastViewed = useUserStore((s) => s.lastViewed);
  const initialized = useUserStore((s) => s.initialized);

  if (!initialized || !lastViewed) {
    return null;
  }

  const surah = surahs.find((item) => item.number === lastViewed.surahId);
  if (!surah) {
    return null;
  }

  return (
    <ContinueReading
      surahId={lastViewed.surahId}
      surah={surah.englishName}
      ayah={lastViewed.ayahNumber}
      totalAyahs={surah.ayahCount}
    />
  );
}
