// @vitest-environment jsdom
/** Lembar "Ke ayat" dan sakelar Murotal di pemutar (docs/66 §2.2, §3). */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { JumpToAyahSheet } from '@/components/jump-to-ayah-sheet';
import { MurotalToggle } from '@/components/murotal-toggle';
import { dismissAppToast, getAppToast } from '@/lib/app-toast';
import { INFINITE } from '@/lib/repeat-options';
import { useRepeatStore } from '@/stores/repeatStore';
import { useUserStore } from '@/stores/userStore';

vi.mock('next-intl', () => ({
  useTranslations: (ns?: string) => (key: string, v?: Record<string, unknown>) =>
    `${ns}.${key}${v ? ':' + Object.values(v).join(',') : ''}`,
}));
vi.mock('@/hooks/use-media-query', () => ({ useMediaQuery: () => true }));

afterEach(() => cleanup());

describe('JumpToAyahSheet', () => {
  const onJump = vi.fn();
  const onOpenChange = vi.fn();
  beforeEach(() => {
    vi.clearAllMocks();
    render(
      <JumpToAyahSheet
        open
        onOpenChange={onOpenChange}
        surahId={2}
        surahName="Al-Baqarah"
        totalAyahs={286}
        onJump={onJump}
      />,
    );
  });
  const input = () => screen.getByLabelText('jump.inputLabel') as HTMLInputElement;
  const submit = () => screen.getByText('jump.submit') as HTMLButtonElement;

  it('hanya angka dalam rentang yang bisa dibuka', () => {
    expect(submit().disabled).toBe(true);
    fireEvent.change(input(), { target: { value: '287' } });
    expect(submit().disabled).toBe(true);
    expect(screen.getByText('jump.rangeHint:286')).toBeTruthy();
    fireEvent.change(input(), { target: { value: '2a55' } });
    expect(input().value).toBe('255');
    fireEvent.click(submit());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onJump).toHaveBeenCalledWith(255);
  });

  it('pintasan awal juz', () => {
    fireEvent.click(screen.getByText('jump.juzStart:3,253'));
    expect(onJump).toHaveBeenCalledWith(253);
  });
});

describe('MurotalToggle', () => {
  const updateSettings = vi.fn(async (patch: object) => {
    useUserStore.setState((s) => ({ settings: { ...s.settings, ...patch } }));
  });
  beforeEach(() => {
    dismissAppToast();
    useUserStore.setState((s) => ({
      updateSettings,
      settings: { ...s.settings, murotalEnabled: false },
    }));
    useRepeatStore.setState({ config: { target: 'current_ayah', count: 5, range: null } });
    render(<MurotalToggle />);
  });
  const button = () => screen.getByLabelText('audio.murotalToggle');

  it('mengubah pengaturan yang sama dengan halaman Pengaturan', () => {
    fireEvent.click(button());
    expect(updateSettings).toHaveBeenCalledWith({ murotalEnabled: true });
    expect(button().getAttribute('aria-pressed')).toBe('true');
    expect(getAppToast()?.message).toBe('audio.murotalOnToast');
    fireEvent.click(button());
    expect(useUserStore.getState().settings.murotalEnabled).toBe(false);
    expect(getAppToast()?.message).toBe('audio.murotalOffToast');
  });

  it('memberi tahu bila pengulangan tanpa batas menahan perpindahan', () => {
    useRepeatStore.setState({ config: { target: 'current_ayah', count: INFINITE, range: null } });
    fireEvent.click(button());
    expect(getAppToast()?.message).toBe('audio.murotalOnInfiniteToast');
  });
});
