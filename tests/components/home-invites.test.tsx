// @vitest-environment jsdom
/** Paling banyak satu ajakan di Beranda (docs/66 §6.3). */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HomeInvites } from '@/components/home-invites';
import { HOME_INVITES_STORAGE_KEY, localDay, readHomeInvites } from '@/lib/home-invites';
import { completeThreadsGate, isThreadsGateCompleted } from '@/lib/threads-gate';

vi.mock('next-intl', () => ({
  useTranslations: (ns?: string) => (key: string) => `${ns}.${key}`,
}));
const install = vi.hoisted(() => ({
  showBanner: false,
  canNativePrompt: true,
  isIosHint: false,
  promptInstall: vi.fn(),
  dismissBanner: vi.fn(),
}));
vi.mock('@/hooks/use-install-prompt', () => ({ useInstallPrompt: () => ({ ...install }) }));

function setup(usageDays: number, extra = {}, android = true) {
  window.localStorage.setItem(
    HOME_INVITES_STORAGE_KEY,
    JSON.stringify({ usageDays, lastDay: localDay(), ...extra }),
  );
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(android ? 'Android 14' : 'iPhone');
  const view = render(<HomeInvites />);
  act(() => void vi.advanceTimersByTime(2000));
  return view;
}

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
  install.showBanner = false;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const APP = 'invites.androidApp.title';
const THREADS = 'invites.threads.title';

describe('HomeInvites', () => {
  it('kunjungan pertama kosong', () => {
    setup(1);
    expect(screen.queryByText(APP)).toBeNull();
    expect(screen.queryByText(THREADS)).toBeNull();
  });

  it('pemasangan PWA didahulukan; menutupnya tidak memunculkan ajakan lain', () => {
    install.showBanner = true;
    setup(9);
    expect(screen.queryByText(APP)).toBeNull();
    fireEvent.click(screen.getByLabelText('pwa.installDismiss'));
    act(() => void vi.advanceTimersByTime(2000));
    expect(install.dismissBanner).toHaveBeenCalled();
    expect(screen.queryByText(APP)).toBeNull();
  });

  it('kartu aplikasi Android tidak kembali setelah ditutup', () => {
    const { unmount } = setup(3);
    expect(screen.getByText(APP)).toBeTruthy();
    fireEvent.click(screen.getByLabelText('invites.dismiss'));
    expect(screen.queryByText(APP)).toBeNull();
    expect(readHomeInvites().androidAppClosed).toBe(true);
    unmount();
  });

  it('di iPhone tidak ada kartu aplikasi Android', () => {
    setup(5, {}, false);
    expect(screen.queryByText(APP)).toBeNull();
  });

  it('Threads: dibuka = selesai; pengguna gerbang lama tidak diajak', () => {
    const { unmount } = setup(7, { androidAppClosed: true });
    fireEvent.click(screen.getByRole('link'));
    expect(isThreadsGateCompleted()).toBe(true);
    unmount();
    window.localStorage.clear();
    completeThreadsGate();
    setup(7, { androidAppClosed: true });
    expect(screen.queryByText(THREADS)).toBeNull();
  });
});
