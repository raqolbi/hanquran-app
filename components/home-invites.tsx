'use client';

import { useEffect, useState } from 'react';
import { AtSign, Smartphone, X, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';

import { InstallBannerView } from '@/components/shared/install-banner';
import { useInstallPrompt } from '@/hooks/use-install-prompt';
import {
  ANDROID_APP_URL,
  APP_AUTHOR_THREADS_HANDLE,
  APP_AUTHOR_THREADS_URL,
} from '@/lib/app-about';
import {
  closeHomeInvite,
  isAndroidDevice,
  localDay,
  readHomeInvites,
  recordUsageDay,
  resolveHomeInvite,
  type HomeInviteKind,
} from '@/lib/home-invites';
import { completeThreadsGate } from '@/lib/threads-gate';

type CardKind = Exclude<HomeInviteKind, 'install'>;

/** Beri waktu browser menawarkan pemasangan PWA sebelum memilih ajakan lain. */
const INSTALL_PROMPT_GRACE_MS = 1500;

/**
 * Paling banyak satu ajakan di Beranda (`docs/66` §6.3). Ajakan yang sudah
 * tampil tidak diganti ajakan lain selama kunjungan ini.
 */
export function HomeInvites() {
  const install = useInstallPrompt();
  const [card, setCard] = useState<CardKind | null>(null);
  const [closed, setClosed] = useState(false);
  const installVisible = install.showBanner && !card;

  useEffect(() => {
    recordUsageDay();
  }, []);

  useEffect(() => {
    if (installVisible || closed || card) return;
    const timer = window.setTimeout(() => {
      setCard(
        resolveHomeInvite({
          record: readHomeInvites(),
          today: localDay(),
          androidDevice: isAndroidDevice(),
          androidAppUrl: ANDROID_APP_URL,
          threadsUrl: APP_AUTHOR_THREADS_URL,
        }),
      );
    }, INSTALL_PROMPT_GRACE_MS);
    return () => window.clearTimeout(timer);
  }, [installVisible, closed, card]);

  if (closed) return null;

  if (installVisible) {
    return (
      <InstallBannerView
        {...install}
        dismissBanner={() => {
          install.dismissBanner();
          closeHomeInvite('install');
          setClosed(true);
        }}
      />
    );
  }

  if (!card) return null;

  const finish = () => {
    closeHomeInvite(card);
    if (card === 'threads') completeThreadsGate();
    setClosed(true);
  };

  return card === 'androidApp' ? (
    <InviteCard kind={card} icon={Smartphone} href={ANDROID_APP_URL} onFinish={finish} />
  ) : (
    <InviteCard kind={card} icon={AtSign} href={APP_AUTHOR_THREADS_URL} onFinish={finish} />
  );
}

function InviteCard({
  kind,
  icon: Icon,
  href,
  onFinish,
}: {
  kind: CardKind;
  icon: LucideIcon;
  href: string;
  onFinish: () => void;
}) {
  const t = useTranslations(`invites.${kind}`);
  const tInvites = useTranslations('invites');
  const tCredits = useTranslations('about.credits');

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-4"
      aria-label={t('title')}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon size={18} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">{t('title')}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('body', { handle: APP_AUTHOR_THREADS_HANDLE })}
          </p>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onFinish}
            className="-mb-2 mt-1 inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('action')}
            <span className="sr-only">{tCredits('opensInNewTab')}</span>
          </a>
        </div>
        <button
          type="button"
          onClick={onFinish}
          aria-label={tInvites('dismiss')}
          className="-mr-2 -mt-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </motion.section>
  );
}
