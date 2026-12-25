'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronRight, ExternalLink, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  ARABIC_TEXT_SIZE_PX,
  fontSizeToTextSize,
  textSizeToFontSize,
  type ArabicTextSize,
} from '@/lib/arabic-text-size';
import { NativeAwareLink } from '@/components/native-aware-link';
import { navigateApp } from '@/lib/navigate';
import { routes } from '@/lib/routes';
import { formatMegabytes } from '@/lib/format-bytes';
import { clearOfflineAudioCache } from '@/services/cache-manager';
import { useUserStore } from '@/stores/userStore';
import { selectBadgeVariant, useOfflineStore } from '@/stores/offlineStore';
import { normalizeReciterId } from '@/lib/reciter-preference';
import { trackMurotalEnabled } from '@/lib/analytics';
import { ANDROID_APP_URL } from '@/lib/app-about';
import type { AppLocale } from '@/types';

import { Logo } from '@/components/shared/Logo';
import { useScrolled } from '@/hooks/use-scrolled';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui/segmented-control';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  OfflineStatusBadge,
} from '@/components/offline-status-badge';
import {
  SettingsRow,
  SettingsSection,
} from '@/components/settings-section';

import { useReciters } from '@/hooks/use-reciters';
import { hasWordTimings } from '@/services/quran/word-timings';
import { useIsClient } from '@/hooks/use-is-client';
import { quranFont } from '@/lib/quran-font';

const LOCALE_OPTIONS: ReadonlyArray<SegmentedOption<AppLocale>> = [
  { value: 'id', label: 'Bahasa Indonesia' },
  { value: 'en', label: 'English' },
];

export default function SettingsPage() {
  const t = useTranslations('settings');
  const tAbout = useTranslations('about');
  const tHelp = useTranslations('help');
  const tCommon = useTranslations('common');
  const appLocale = useUserStore((s) => s.settings.appLocale);
  const reciterId = useUserStore((s) => s.settings.reciterId);
  const fontSize = useUserStore((s) => s.settings.fontSize);
  const updateSettings = useUserStore((s) => s.updateSettings);
  const storageUnavailable = useUserStore(
    (s) => s.initialized && !s.persistenceAvailable,
  );
  const textSize = fontSizeToTextSize(fontSize);

  const { reciters } = useReciters();
  const wordTimingReciterCount = reciters.filter((reciter) =>
    hasWordTimings(reciter.id),
  ).length;
  const contrastMode = useUserStore((s) => s.settings.contrastMode);
  const smoothAnimation = useUserStore((s) => s.settings.smoothAnimation);
  const autoFollowPlayback = useUserStore((s) => s.settings.autoFollowPlayback);
  const murotalEnabled = useUserStore((s) => s.settings.murotalEnabled);
  const autoDownloadOnPlay = useUserStore((s) => s.settings.autoDownloadOnPlay);
  const wordHighlight = useUserStore((s) => s.settings.wordHighlight);
  const wordLoopGapMs = useUserStore((s) => s.settings.wordLoopGapMs);

  const badgeStatus = useOfflineStore(selectBadgeVariant);
  const totalSizeBytes = useOfflineStore((s) => s.manifestSummary.totalSizeBytes);
  const audioCacheMb = formatMegabytes(totalSizeBytes);
  const quranDataCached = true;

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [clearCacheError, setClearCacheError] = useState<string | null>(null);
  const [offlineUiReady, setOfflineUiReady] = useState(false);
  const isClient = useIsClient();
  const offlineReady = isClient && offlineUiReady;

  useEffect(() => {
    let cancelled = false;

    void useOfflineStore
      .getState()
      .refreshManifest()
      .finally(() => {
        if (!cancelled) {
          setOfflineUiReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const displayBadgeStatus = offlineReady ? badgeStatus : 'online';
  const displayAudioCacheMb = offlineReady
    ? audioCacheMb
    : formatMegabytes(0);
  const clearCacheDisabled =
    !offlineReady || totalSizeBytes === 0 || isClearingCache;

  const textSizeOptions: ReadonlyArray<SegmentedOption<ArabicTextSize>> = [
    { value: 'small', label: t('textSize.small') },
    { value: 'medium', label: t('textSize.medium') },
    { value: 'large', label: t('textSize.large') },
  ];

  const wordLoopGapOptions: ReadonlyArray<SegmentedOption<string>> = (
    [0, 1000, 2000, 3000] as const
  ).map((ms) => ({
    value: String(ms),
    label:
      ms === 0
        ? t('playback.wordLoopGapOff')
        : t('playback.wordLoopGapSeconds', { count: ms / 1000 }),
  }));

  const localeOptions = LOCALE_OPTIONS.map((option) => ({
    ...option,
    label: t(`language.${option.value}`),
  }));

  const selectedReciter = reciters.find(
    (reciter) => reciter.id === normalizeReciterId(reciterId),
  );
  const selectedQariName = selectedReciter?.name ?? t('qari.selectPlaceholder');

  const handleReciterChange = (value: string | null) => {
    // Select base-ui bisa mengirim `null` (tanpa pilihan) — abaikan.
    if (!value) return;
    void updateSettings({ reciterId: value });
  };

  const handleClearCache = () => {
    setClearCacheError(null);
    setIsClearingCache(true);

    void clearOfflineAudioCache()
      .then(() => {
        setConfirmClearOpen(false);
      })
      .catch(() => {
        setClearCacheError(t('offline.clearCacheFailed'));
      })
      .finally(() => {
        setIsClearingCache(false);
      });
  };

  const handleLocaleChange = (locale: AppLocale) => {
    void updateSettings({ appLocale: locale });
  };

  const handleTextSizeChange = (size: ArabicTextSize) => {
    void updateSettings({ fontSize: textSizeToFontSize(size) });
  };

  const handleHighContrastChange = (enabled: boolean) => {
    void updateSettings({ contrastMode: enabled ? 'high' : 'default' });
  };

  const handleSmoothAnimationChange = (enabled: boolean) => {
    void updateSettings({ smoothAnimation: enabled });
  };

  const handleAutoFollowPlaybackChange = (enabled: boolean) => {
    void updateSettings({ autoFollowPlayback: enabled });
  };

  const handleMurotalEnabledChange = (enabled: boolean) => {
    if (enabled && !murotalEnabled) {
      trackMurotalEnabled({ enabled: true });
    }
    void updateSettings({ murotalEnabled: enabled });
  };

  const handleWordHighlightChange = (enabled: boolean) => {
    void updateSettings({ wordHighlight: enabled });
  };

  const handleWordLoopGapChange = (value: string) => {
    const ms = Number(value);
    if (ms === 0 || ms === 1000 || ms === 2000 || ms === 3000) {
      void updateSettings({ wordLoopGapMs: ms });
    }
  };

  const handleAutoDownloadOnPlayChange = (enabled: boolean) => {
    void updateSettings({ autoDownloadOnPlay: enabled });
  };

  return (
    <div className="min-h-dvh bg-background pb-16">
      <SettingsHeader />

      <main className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6 sm:px-6">
        {storageUnavailable ? (
          // Degraded mode (docs/15 §12.5): Dexie tidak dapat dibuka.
          <div
            role="status"
            className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <p className="font-semibold">{t('storage.unavailableTitle')}</p>
            <p className="mt-1">{t('storage.unavailableBody')}</p>
          </div>
        ) : null}

        <SettingsSection
          title={t('language.title')}
          description={t('language.description')}
        >
          <SegmentedControl
            value={appLocale}
            onChange={handleLocaleChange}
            options={localeOptions}
            ariaLabel={t('language.ariaLabel')}
          />
        </SettingsSection>

        <SettingsSection
          title={t('qari.title')}
          description={t('qari.description')}
        >
          <Select
            value={normalizeReciterId(reciterId)}
            onValueChange={handleReciterChange}
          >
            <SelectTrigger aria-label={t('qari.selectAriaLabel')}>
              <SelectValue placeholder={t('qari.selectPlaceholder')}>
                {selectedQariName}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-[min(24rem,60vh)] overflow-y-auto">
              {reciters.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{option.name}</span>
                    <ReciterBadges
                      memorization={option.memorization}
                      wordHighlight={hasWordTimings(option.id)}
                    />
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedReciter ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <ReciterBadges
                memorization={selectedReciter.memorization}
                wordHighlight={hasWordTimings(selectedReciter.id)}
              />
              {!hasWordTimings(selectedReciter.id) ? (
                <span>{t('qari.noWordHighlight')}</span>
              ) : null}
            </div>
          ) : null}
          <p className="mt-2 text-xs text-muted-foreground">{t('qari.legend')}</p>
        </SettingsSection>

        <SettingsSection
          title={t('playback.title')}
          description={t('playback.description')}
        >
          <div className="divide-y divide-border">
            <div className="pb-4">
              <SettingsRow
                label={t('playback.autoFollow')}
                description={t('playback.autoFollowDescription')}
                control={
                  <Switch
                    checked={autoFollowPlayback}
                    onCheckedChange={handleAutoFollowPlaybackChange}
                    aria-label={t('playback.autoFollowAriaLabel')}
                  />
                }
              />
            </div>
            <div className="py-4">
              <SettingsRow
                label={t('playback.wordHighlight')}
                description={t('playback.wordHighlightDescription', {
                  count: wordTimingReciterCount,
                })}
                control={
                  <Switch
                    checked={wordHighlight}
                    onCheckedChange={handleWordHighlightChange}
                    aria-label={t('playback.wordHighlightAriaLabel')}
                  />
                }
              />
            </div>
            <div className="space-y-3 py-4">
              <SettingsRow
                label={t('playback.wordLoopGap')}
                description={t('playback.wordLoopGapDescription')}
              />
              <SegmentedControl
                value={String(wordLoopGapMs ?? 1000)}
                onChange={handleWordLoopGapChange}
                options={wordLoopGapOptions}
                ariaLabel={t('playback.wordLoopGapAriaLabel')}
              />
            </div>
            <div className="pt-4">
              <SettingsRow
                label={t('playback.murotalEnabled')}
                description={t('playback.murotalEnabledDescription')}
                control={
                  <Switch
                    checked={murotalEnabled}
                    onCheckedChange={handleMurotalEnabledChange}
                    aria-label={t('playback.murotalEnabledAriaLabel')}
                  />
                }
              />
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          title={t('textSize.title')}
          description={t('textSize.description')}
        >
          <div className="space-y-4">
            <SegmentedControl
              value={textSize}
              onChange={handleTextSizeChange}
              options={textSizeOptions}
              ariaLabel={t('textSize.ariaLabel')}
            />
            <TextSizePreview size={textSize} />
          </div>
        </SettingsSection>

        <SettingsSection
          title={t('offline.title')}
          description={t('offline.description')}
        >
          <div className="space-y-4">
            <OfflineStatusBadge status={displayBadgeStatus} />

            <dl className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t('offline.audioCached')}</dt>
                <dd className="font-medium text-foreground">
                  {displayAudioCacheMb} MB
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t('offline.quranData')}</dt>
                <dd className="font-medium text-foreground">
                  {quranDataCached ? tCommon('cached') : tCommon('notCached')}
                </dd>
              </div>
            </dl>

            <SettingsRow
              label={t('offline.autoDownloadOnPlay')}
              description={t('offline.autoDownloadOnPlayDescription')}
              control={
                <Switch
                  checked={autoDownloadOnPlay}
                  onCheckedChange={handleAutoDownloadOnPlayChange}
                  aria-label={t('offline.autoDownloadOnPlayAriaLabel')}
                />
              }
            />

            <button
              type="button"
              onClick={() => {
                setClearCacheError(null);
                setConfirmClearOpen(true);
              }}
              disabled={clearCacheDisabled}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Trash2 size={16} />
              {t('offline.clearCache')}
            </button>

            {clearCacheError ? (
              <p className="text-sm text-destructive" role="alert">
                {clearCacheError}
              </p>
            ) : null}
          </div>
        </SettingsSection>

        <SettingsSection
          title={t('accessibility.title')}
          description={t('accessibility.description')}
        >
          <div className="divide-y divide-border">
            <div className="pb-4">
              <SettingsRow
                label={t('accessibility.highContrast')}
                description={t('accessibility.highContrastDescription')}
                control={
                  <Switch
                    checked={contrastMode === 'high'}
                    onCheckedChange={handleHighContrastChange}
                    aria-label={t('accessibility.highContrastAriaLabel')}
                  />
                }
              />
            </div>
            <div className="pt-4">
              <SettingsRow
                label={t('accessibility.smoothAnimation')}
                description={t('accessibility.smoothAnimationDescription')}
                control={
                  <Switch
                    checked={smoothAnimation}
                    onCheckedChange={handleSmoothAnimationChange}
                    aria-label={t('accessibility.smoothAnimationAriaLabel')}
                  />
                }
              />
            </div>
          </div>
        </SettingsSection>

        <nav aria-label={tAbout('navAriaLabel')} className="space-y-3">
          <NativeAwareLink
            href={routes.settingsHelp()}
            className="flex h-14 w-full items-center justify-between rounded-2xl border border-border bg-white px-4 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>{tHelp('navLink')}</span>
            <ChevronRight size={20} className="text-muted-foreground" aria-hidden />
          </NativeAwareLink>
          {ANDROID_APP_URL ? (
            <a
              href={ANDROID_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-border bg-white px-4 py-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>
                <span className="block">{t('androidApp.title')}</span>
                <span className="block text-xs font-normal text-muted-foreground">
                  {t('androidApp.description')}
                </span>
              </span>
              <ExternalLink size={18} className="shrink-0 text-muted-foreground" aria-hidden />
              <span className="sr-only">{tAbout('credits.opensInNewTab')}</span>
            </a>
          ) : null}
          <NativeAwareLink
            href={routes.settingsAbout()}
            className="flex h-14 w-full items-center justify-between rounded-2xl border border-border bg-white px-4 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>{tAbout('navLink')}</span>
            <ChevronRight size={20} className="text-muted-foreground" aria-hidden />
          </NativeAwareLink>
        </nav>
      </main>

      <ClearCacheDialog
        open={confirmClearOpen}
        onOpenChange={setConfirmClearOpen}
        onConfirm={handleClearCache}
        isClearing={isClearingCache}
      />
    </div>
  );
}

/** Tanda qari: Untuk Hafalan (Muallim), Sorot Kata (data quran-align). */
function ReciterBadges({
  memorization,
  wordHighlight,
}: {
  memorization?: boolean;
  wordHighlight: boolean;
}) {
  const t = useTranslations('settings.qari');
  const badge =
    'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium leading-none';
  return (
    <>
      {memorization ? (
        <span className={`${badge} bg-sky-100 text-sky-900`}>
          {t('badgeMemorization')}
        </span>
      ) : null}
      {wordHighlight ? (
        <span className={`${badge} bg-emerald-100 text-emerald-900`}>
          {t('badgeWordHighlight')}
        </span>
      ) : null}
    </>
  );
}

function SettingsHeader() {
  const scrolled = useScrolled();
  const router = useRouter();
  const t = useTranslations('settings');
  const tCommon = useTranslations('common');

  const handleBack = () => {
    navigateApp(routes.home(), (href) => router.push(href));
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={cn(
        'sticky top-0 z-30 border-b bg-background pt-safe transition-[box-shadow,border-color] duration-200',
        scrolled ? 'border-border shadow-[0_2px_12px_-6px_rgb(0_0_0/0.18)]' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={handleBack}
          className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={tCommon('back')}
        >
          <ArrowLeft size={20} />
        </button>
        <Logo size={24} alt="" />
        <h1 className="text-lg font-semibold text-foreground">{t('title')}</h1>
      </div>
    </motion.header>
  );
}

interface TextSizePreviewProps {
  size: ArabicTextSize;
}

function TextSizePreview({ size }: TextSizePreviewProps) {
  const tCommon = useTranslations('common');

  return (
    <div className="rounded-xl border border-border bg-muted/40 px-4 py-5">
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {tCommon('preview')}
      </p>
      <motion.p
        key={size}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        dir="rtl"
        className={`${quranFont.className} text-center text-foreground`}
        style={{ fontSize: ARABIC_TEXT_SIZE_PX[size], lineHeight: 1.9 }}
      >
        بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
      </motion.p>
    </div>
  );
}

interface ClearCacheDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isClearing?: boolean;
}

function ClearCacheDialog({
  open,
  onOpenChange,
  onConfirm,
  isClearing = false,
}: ClearCacheDialogProps) {
  const t = useTranslations('settings.offline');
  const tCommon = useTranslations('common');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('clearCacheTitle')}</DialogTitle>
          <DialogDescription>{t('clearCacheDescription')}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={isClearing}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-white px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {tCommon('cancel')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isClearing}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-destructive/10 px-5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
          >
            {isClearing ? t('clearCacheInProgress') : t('clearCache')}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
