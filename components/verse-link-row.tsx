'use client';

import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { NativeAwareLink } from '@/components/native-aware-link';
import { routes } from '@/lib/routes';

/** Baris tautan ke satu ayat: daftar Juz dan hasil rujukan di pencarian. */
export function VerseLinkRow({
  surahId,
  ayah,
  leading,
  title,
  subtitle,
}: {
  surahId: number;
  ayah: number;
  leading: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
}) {
  return (
    <NativeAwareLink
      href={routes.surah(surahId, ayah)}
      prefetch={false}
      className="flex min-h-[4.5rem] w-full items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 text-left transition-colors hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/10 bg-gradient-to-br from-primary/15 to-accent/15 text-sm font-bold tabular-nums text-primary">
        {leading}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-foreground">{title}</span>
        <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-muted-foreground" aria-hidden="true" />
    </NativeAwareLink>
  );
}
