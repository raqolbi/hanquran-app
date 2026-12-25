'use client';

import { motion } from 'motion/react';
import { Download, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { LocaleText } from '@/components/shared/locale-text';
import { useInstallPrompt } from '@/hooks/use-install-prompt';
import { getLocalePair } from '@/lib/locale-text';

// Label pra-paint (docs/21 §5.6): banner tampil di atas liputan beranda.
const INSTALL_TITLE = getLocalePair('pwa', 'installTitle');
const INSTALL_DESCRIPTION = getLocalePair('pwa', 'installDescription');
const INSTALL_IOS_HINT = getLocalePair('pwa', 'installIOSHint');
const INSTALL_ACTION = getLocalePair('pwa', 'installAction');

export function InstallBanner() {
  return <InstallBannerView {...useInstallPrompt()} />;
}

/** Tampilan saja; Beranda memakainya lewat `HomeInvites` (`docs/66` §6.3). */
export function InstallBannerView({
  showBanner,
  canNativePrompt,
  isIosHint,
  promptInstall,
  dismissBanner,
}: ReturnType<typeof useInstallPrompt>) {
  const t = useTranslations('pwa');

  if (!showBanner) {
    return null;
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-4"
      aria-label={t('installAriaLabel')}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Download size={18} aria-hidden />
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">
            <LocaleText pair={INSTALL_TITLE} />
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            <LocaleText
              pair={isIosHint ? INSTALL_IOS_HINT : INSTALL_DESCRIPTION}
            />
          </p>

          {canNativePrompt ? (
            <button
              type="button"
              onClick={() => void promptInstall()}
              className="mt-3 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LocaleText pair={INSTALL_ACTION} />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={dismissBanner}
          className="-mr-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={t('installDismiss')}
        >
          <X size={18} />
        </button>
      </div>
    </motion.section>
  );
}
