'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { WordLoopHint } from '@/components/word-loop-hint';
import { WordLoopStatus } from '@/components/word-loop-status';
import { AudioPlayer } from '@/components/audio-player';
import { RepeatSelector } from '@/components/repeat-selector';
import { RepeatSettingsDialog } from '@/components/repeat-settings-dialog';
import { parseAyahParam, clampAyahNumber } from '@/lib/ayah-param';
import { parseSurahIdFromPathname, routes } from '@/lib/routes';
import { navigateApp } from '@/lib/navigate';
import { useArabicTextSize } from '@/hooks/use-arabic-text-size';
import { usePreferredReciterId } from '@/hooks/use-preferred-reciter';
import { useSurah } from '@/hooks/use-surah';
import { useReadingDisplay } from '@/hooks/use-reading-display';
import { useSurahDetailBottomInset } from '@/hooks/use-surah-detail-bottom-inset';
import { useSurahRepeatPlayback } from '@/hooks/use-surah-repeat-playback';
import { useFocusKeyboardShortcuts } from '@/hooks/use-focus-keyboard-shortcuts';
import { useWordLoopControls } from '@/hooks/use-word-loop-controls';
import { usePersistLastViewed } from '@/hooks/use-persist-last-viewed';
import { useTrackSurahOpened } from '@/hooks/use-track-surah-opened';
import { DataLoadErrorFallback } from '@/components/shared/ErrorFallback';
import type { SurahData } from '@/services/quran';
import type { AppLocale } from '@/types';
import { LiveQuranAyahText } from '@/components/quran-ayah-text';
import { useUserStore } from '@/stores/userStore';
import { useWordLoopStore } from '@/stores/wordLoopStore';
import { WORD_LOOP_CHIP_SPACE } from '@/lib/surah-detail-chrome';

interface FocusModePageProps {
  params: Promise<{ id: string }>;
}

interface FocusModeLoadedProps {
  surah: SurahData;
  surahIdParam: string;
  startAyah: number;
  contentLocale: AppLocale | null;
}

function FocusModeLoaded({
  surah,
  surahIdParam,
  startAyah,
  contentLocale,
}: FocusModeLoadedProps) {
  const tFocus = useTranslations('focus');
  const tPlayback = useTranslations('settings.playback');
  const router = useRouter();
  const { showTranslation, showTransliteration } = useReadingDisplay();
  const { focusArabicStyle } = useArabicTextSize();
  const reciterId = usePreferredReciterId();
  const wordHighlight = useUserStore((s) => s.settings.wordHighlight);

  const [activeAyah, setActiveAyah] = useState(() =>
    clampAyahNumber(startAyah, surah.ayahs.length),
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quranCompleteNotice, setQuranCompleteNotice] = useState(false);

  const totalAyahs = surah.ayahs.length;

  // Posisi baca disimpan hanya setelah ada interaksi (docs/39 A1):
  // audio diputar atau pengguna berpindah dari ayat awal.
  const [engaged, setEngaged] = useState(false);
  const initialAyah = clampAyahNumber(startAyah, surah.ayahs.length);
  usePersistLastViewed(surah.number, activeAyah, engaged);
  useTrackSurahOpened(surah);

  const {
    isActiveAyahPlaying,
    togglePlayback,
    goToPreviousTrack,
    goToNextTrack,
    isPreviousDisabled,
    isNextDisabled,
    prefetchNextAyah,
    repeatCount,
    repeatStatusProps,
    showRepeatProgress,
    handleCountChange,
    handleApplyRepeatSettings,
    isPlaybackBlocked,
    notifyIfPlaybackBlocked,
  } = useSurahRepeatPlayback({
    surahId: surah.number,
    routeMode: 'focus',
    activeAyah,
    totalAyahs,
    reciterId,
    surahName: surah.englishName,
    setActiveAyah,
    onQuranComplete: () => setQuranCompleteNotice(true),
  });

  const { bottomInset, audioChromeHeight, audioRef } = useSurahDetailBottomInset({
    enabled: true,
    remeasureKey: `${isActiveAyahPlaying}-${showTranslation}-${showTransliteration}`,
  });

  // `?ayah` berubah (navigasi di halaman yang sama): pindah ke ayat itu.
  // Disesuaikan saat render, bukan di effect.
  const [syncedStartAyah, setSyncedStartAyah] = useState(initialAyah);
  const startAyahChanged = syncedStartAyah !== initialAyah;
  if (startAyahChanged) {
    setSyncedStartAyah(initialAyah);
    setActiveAyah(initialAyah);
  }

  if (
    !startAyahChanged &&
    !engaged &&
    (isActiveAyahPlaying || activeAyah !== initialAyah)
  ) {
    setEngaged(true);
  }

  const currentAyah = useMemo(
    () => surah.ayahs.find((a) => a.number === activeAyah) ?? surah.ayahs[0],
    [surah.ayahs, activeAyah],
  );

  const wordLoopActive = useWordLoopStore((s) => s.loop?.surahId === surah.number);
  const wordLoop = useWordLoopControls({
    surahId: surah.number,
    surahName: surah.englishName,
    activeAyah,
    reciterId,
    notifyIfPlaybackBlocked,
  });

  useFocusKeyboardShortcuts({
    enabled: !settingsOpen,
    onPrevious: goToPreviousTrack,
    onNext: goToNextTrack,
    onTogglePlay: () => void togglePlayback(),
    isPreviousDisabled,
    isNextDisabled,
  });

  useEffect(() => {
    prefetchNextAyah();
  }, [activeAyah, prefetchNextAyah]);

  const handleExit = () => {
    navigateApp(routes.surah(surahIdParam, activeAyah), (href) =>
      router.push(href),
    );
  };

  return (
    <div className="relative min-h-dvh flex flex-col bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-emerald-50/40"
      />

      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="relative z-10 flex items-center justify-between px-4 py-4 pt-[calc(1rem+var(--app-safe-top))] sm:px-6"
      >
        <button
          type="button"
          onClick={handleExit}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white/80 px-3 py-2 text-sm font-medium text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={tFocus('exitAriaLabel')}
        >
          <X size={16} />
          <span>{tFocus('exit')}</span>
        </button>

        <p className="text-sm font-semibold text-foreground">
          {tFocus('ayahCounter', { current: activeAyah, total: totalAyahs })}
        </p>
      </motion.header>

      <h1 className="sr-only">
        {tFocus('heading', { surah: surah.englishName })}
      </h1>

      <main
        className="relative z-10 flex flex-1 items-center justify-center px-4 sm:px-8"
        style={{
          paddingBottom: bottomInset + (wordLoopActive ? WORD_LOOP_CHIP_SPACE : 0),
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeAyah}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-full max-w-3xl text-center space-y-6"
          >
            <LiveQuranAyahText
              text={currentAyah.arabic}
              style={focusArabicStyle}
              surahId={surah.number}
              ayahNumber={currentAyah.number}
              reciterId={reciterId}
              enabled={wordHighlight}
              wordLoop={wordLoop}
            />

            {showTransliteration && currentAyah.transliteration && (
              <p className="text-base sm:text-lg italic text-muted-foreground leading-relaxed px-2">
                {currentAyah.transliteration}
              </p>
            )}

            {showTranslation && currentAyah.translation && (
              <p
                data-content-locale={contentLocale ?? undefined}
                className={cn(
                  'text-sm sm:text-base text-muted-foreground leading-relaxed px-2',
                  showTransliteration &&
                    currentAyah.transliteration &&
                    'border-t border-border/60 pt-4',
                )}
              >
                {currentAyah.translation}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <AudioPlayer
        ref={audioRef}
        bottomChromeHeight={audioChromeHeight}
        surahId={surah.number}
        currentAyah={activeAyah}
        reciterId={reciterId}
        onTogglePlay={() => void togglePlayback()}
        onPrevious={goToPreviousTrack}
        onNext={goToNextTrack}
        isPreviousDisabled={isPreviousDisabled}
        isNextDisabled={isNextDisabled}
        isPlaybackBlocked={isPlaybackBlocked}
        onPlaybackBlocked={notifyIfPlaybackBlocked}
        toolbarStart={
          <RepeatSelector
            variant="inline"
            count={repeatCount}
            isActive={showRepeatProgress}
            statusProps={repeatStatusProps}
            bottomChromeHeight={audioChromeHeight}
            onCountChange={handleCountChange}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        }
      />

      <WordLoopStatus surahId={surah.number} bottomOffset={audioChromeHeight} />
      <WordLoopHint
        surahId={surah.number}
        available={!!wordLoop}
        bottomOffset={audioChromeHeight}
      />

      {quranCompleteNotice ? (
        <p
          role="status"
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] left-4 right-4 z-40 mx-auto max-w-2xl rounded-lg border border-border bg-background/95 px-4 py-3 text-center text-sm text-foreground shadow-md"
        >
          {tPlayback('quranComplete')}
        </p>
      ) : null}

      <RepeatSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        repeatCount={repeatStatusProps.repeatCount}
        targetType={repeatStatusProps.targetType}
        fromAyah={repeatStatusProps.rangeFrom}
        toAyah={repeatStatusProps.rangeTo}
        currentAyah={activeAyah}
        totalAyahs={totalAyahs}
        surahName={surah.englishName}
        onApply={handleApplyRepeatSettings}
      />
    </div>
  );
}

export default function FocusModePage({ params }: FocusModePageProps) {
  const t = useTranslations('errors');
  const tLoading = useTranslations('loading');
  const pathname = usePathname();
  const resolvedParams = React.use(params);
  const surahId = parseSurahIdFromPathname(pathname) || resolvedParams.id;
  const searchParams = useSearchParams();
  // Input URL tak tepercaya — `?ayah=abc` dulu menghasilkan NaN (docs/35 §9 H1).
  const startAyah = parseAyahParam(searchParams.get('ayah'));

  const { surah, loading, error, retry, contentLocale } = useSurah(surahId);

  if (loading) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <p className="text-muted-foreground">{tLoading('focusMode')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <DataLoadErrorFallback message={error} onRetry={retry} variant="page" />
    );
  }

  if (!surah) {
    return (
      <DataLoadErrorFallback
        message={t('surahNotFound')}
        onRetry={retry}
        variant="page"
      />
    );
  }

  return (
    <FocusModeLoaded
      surah={surah}
      surahIdParam={surahId}
      startAyah={startAyah}
      contentLocale={contentLocale}
    />
  );
}
