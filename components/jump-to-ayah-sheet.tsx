'use client';

import { useRef, useState, type FormEvent, type RefObject } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useMediaQuery } from '@/hooks/use-media-query';
import { juzStartsInSurah } from '@/lib/verse-reference';
import { DESKTOP_DIALOG_MEDIA } from '@/lib/viewport';

interface JumpToAyahSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  surahId: number;
  surahName: string;
  totalAyahs: number;
  onJump: (ayah: number) => void;
}

/** Lembar "Ke ayat" di halaman surat (`docs/66` §2.2). */
export function JumpToAyahSheet(props: JumpToAyahSheetProps) {
  const t = useTranslations('jump');
  const useDesktopDialog = useMediaQuery(DESKTOP_DIALOG_MEDIA);
  const inputRef = useRef<HTMLInputElement>(null);
  const description = t('description', { surah: props.surahName, total: props.totalAyahs });

  if (useDesktopDialog) {
    return (
      <Dialog open={props.open} onOpenChange={props.onOpenChange}>
        <DialogContent initialFocus={inputRef}>
          <DialogHeader>
            <DialogTitle>{t('title')}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <JumpForm {...props} inputRef={inputRef} />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={props.open} onOpenChange={props.onOpenChange}>
      <DrawerContent initialFocus={inputRef}>
        <DrawerHeader>
          <DrawerTitle>{t('title')}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <JumpForm {...props} inputRef={inputRef} />
      </DrawerContent>
    </Drawer>
  );
}

/** Isi form di-unmount saat lembar ditutup, jadi selalu mulai kosong. */
function JumpForm({
  onOpenChange,
  surahId,
  totalAyahs,
  onJump,
  inputRef,
}: JumpToAyahSheetProps & { inputRef: RefObject<HTMLInputElement | null> }) {
  const t = useTranslations('jump');
  const tCommon = useTranslations('common');
  const [value, setValue] = useState('');

  const ayah = Number(value);
  const valid = value !== '' && ayah >= 1 && ayah <= totalAyahs;
  const showRangeHint = value !== '' && !valid;
  const juzStarts = juzStartsInSurah(surahId);

  const jump = (target: number) => {
    onOpenChange(false);
    onJump(target);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (valid) jump(ayah);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          enterKeyHint="go"
          autoComplete="off"
          maxLength={3}
          value={value}
          onChange={(event) => setValue(event.target.value.replace(/\D/g, ''))}
          aria-label={t('inputLabel')}
          aria-invalid={showRangeHint}
          aria-describedby="jump-range-hint"
          placeholder={`1–${totalAyahs}`}
          className="h-14 w-full rounded-xl border border-border bg-white px-4 text-center text-2xl font-semibold tabular-nums text-foreground placeholder:font-normal placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <p
          id="jump-range-hint"
          aria-live="polite"
          className="mt-1.5 min-h-5 text-center text-sm text-destructive"
        >
          {showRangeHint ? t('rangeHint', { total: totalAyahs }) : ''}
        </p>
      </div>

      {juzStarts.length > 0 ? (
        <ul className="space-y-2">
          {juzStarts.map(({ juz, ayah: start }) => (
            <li key={juz}>
              <button
                type="button"
                onClick={() => jump(start)}
                className="flex min-h-11 w-full items-center justify-between rounded-xl border border-border bg-white px-4 text-left text-sm text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t('juzStart', { juz, ayah: start })}
                <ChevronRight size={18} className="text-muted-foreground" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-white px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {tCommon('cancel')}
        </button>
        <button
          type="submit"
          disabled={!valid}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {t('submit')}
        </button>
      </div>
    </form>
  );
}
