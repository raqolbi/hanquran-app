'use client';

import { Copy, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useIsClient } from '@/hooks/use-is-client';
import { showAppToast } from '@/lib/app-toast';
import { canShareAyah, copyAyah, shareAyah, type AyahShareInput } from '@/lib/share-ayah';

const buttonClassName =
  'inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** Tombol Salin & Bagikan, hanya di kartu ayat aktif (`docs/66` §4). */
export function AyahShareActions({
  surahName,
  ...ayah
}: Omit<AyahShareInput, 'reference'> & { surahName: string }) {
  const t = useTranslations('share');
  const isClient = useIsClient();
  const input: AyahShareInput = {
    ...ayah,
    reference: t('reference', { surah: surahName, surahId: ayah.surahId, ayah: ayah.ayah }),
  };

  return (
    // Tinggi baris label tidak ikut bertambah oleh tombol 44 px.
    <div
      className="-my-3 -mr-3 ml-auto flex items-center"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className={buttonClassName}
        aria-label={t('copyAria', { ayah: ayah.ayah })}
        title={t('copy')}
        onClick={async () => {
          showAppToast(t((await copyAyah(input)) ? 'copied' : 'copyFailed'));
        }}
      >
        <Copy size={18} aria-hidden="true" />
      </button>
      {isClient && canShareAyah() ? (
        <button
          type="button"
          className={buttonClassName}
          aria-label={t('shareAria', { ayah: ayah.ayah })}
          title={t('share')}
          onClick={async () => {
            if (!(await shareAyah(input))) showAppToast(t('shareFailed'));
          }}
        >
          <Share2 size={18} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
