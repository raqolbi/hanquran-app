'use client';

import { ListMusic } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { trackMurotalEnabled } from '@/lib/analytics';
import { showAppToast } from '@/lib/app-toast';
import { INFINITE } from '@/lib/repeat-options';
import { cn } from '@/lib/utils';
import { useRepeatStore } from '@/stores/repeatStore';
import { useUserStore } from '@/stores/userStore';

/**
 * Sakelar Mode Murotal di pemutar (`docs/66` §3). Nilainya sama dengan sakelar
 * di Pengaturan. Ikon saja sulit dikenali, jadi setiap ketukan menampilkan pesan.
 */
export function MurotalToggle() {
  const t = useTranslations('audio');
  const enabled = useUserStore((s) => s.settings.murotalEnabled);
  const updateSettings = useUserStore((s) => s.updateSettings);

  const handleClick = () => {
    const next = !enabled;
    void updateSettings({ murotalEnabled: next });
    if (!next) {
      showAppToast(t('murotalOffToast'));
      return;
    }
    trackMurotalEnabled({ enabled: true });
    const repeatsForever = useRepeatStore.getState().config.count === INFINITE;
    showAppToast(t(repeatsForever ? 'murotalOnInfiniteToast' : 'murotalOnToast'));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={enabled}
      aria-label={t('murotalToggle')}
      title={t('murotalToggle')}
      className={cn(
        // Tampak 32×28 px; `before` memperluas area sentuh menjadi 44×44 px.
        'relative inline-flex h-7 w-8 shrink-0 items-center justify-center rounded-md border transition-colors',
        "before:absolute before:-inset-x-1.5 before:-inset-y-2 before:content-['']",
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring short-landscape:h-6',
        enabled
          ? 'border-primary/50 bg-emerald-50 text-primary'
          : 'border-border bg-white text-muted-foreground hover:text-foreground',
      )}
    >
      <ListMusic size={16} aria-hidden="true" />
    </button>
  );
}
