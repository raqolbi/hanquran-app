'use client';

import { Check, Crosshair } from 'lucide-react';

import { LocaleText } from '@/components/shared/locale-text';
import { getLocalePair } from '@/lib/locale-text';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface VerseDisplayControlsProps {
  showTranslation: boolean;
  showTransliteration: boolean;
  onToggleTranslation: () => void;
  onToggleTransliteration: () => void;
  onFocusMode: () => void;
  /** Pin baris kontrol saat scroll — default aktif di Surah Detail. */
  sticky?: boolean;
}

interface ReadingToggleProps {
  checked: boolean;
  label: ReactNode;
  onClick: () => void;
}

// Label pra-paint (docs/21 §5.6): kontrol ini terlihat di atas lipatan surat.
const TRANSLATION_LABEL = getLocalePair('surah', 'translation');
const TRANSLITERATION_LABEL = getLocalePair('surah', 'transliteration');
const FOCUS_LABEL = getLocalePair('surah', 'focus');

function ReadingToggle({ checked, label, onClick }: ReadingToggleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className={cn(
        'flex flex-1 min-h-11 short-landscape:min-h-9 items-center justify-center gap-1 rounded-lg px-2 py-2 text-sm font-medium transition-all duration-200 short-landscape:text-xs short-landscape:py-1.5',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        // Nyala = hijau penuh + centang; mati = garis netral.
        checked
          ? 'border border-primary bg-primary text-primary-foreground'
          : 'border border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
      )}
    >
      {checked && <Check className="size-4 shrink-0" aria-hidden="true" />}
      <span className="truncate">{label}</span>
    </button>
  );
}

/**
 * Verse Display Controls — satu baris di bawah header surat.
 * Spesifikasi: `docs/22-verse-display-controls.md`
 */
export function VerseDisplayControls({
  showTranslation,
  showTransliteration,
  onToggleTranslation,
  onToggleTransliteration,
  onFocusMode,
  sticky = true,
}: VerseDisplayControlsProps) {
  return (
    <div
      className={cn(
        'max-w-3xl mx-auto px-4 py-3 short-landscape:py-2',
        sticky &&
          'sticky top-0 z-30 pt-[calc(0.75rem+var(--app-safe-top))] border-b border-border bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/90',
      )}
    >
      <div className="flex items-stretch gap-2 sm:gap-3">
        <ReadingToggle
          checked={showTranslation}
          label={<LocaleText pair={TRANSLATION_LABEL} />}
          onClick={onToggleTranslation}
        />
        <ReadingToggle
          checked={showTransliteration}
          label={<LocaleText pair={TRANSLITERATION_LABEL} />}
          onClick={onToggleTransliteration}
        />
        <button
          type="button"
          onClick={onFocusMode}
          className={cn(
            'flex flex-1 min-h-11 short-landscape:min-h-9 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition-all duration-200 short-landscape:text-xs short-landscape:py-1.5',
            'border border-border bg-background text-foreground hover:border-primary/50',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          )}
        >
          <Crosshair className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">
            <LocaleText pair={FOCUS_LABEL} />
          </span>
        </button>
      </div>
    </div>
  );
}
