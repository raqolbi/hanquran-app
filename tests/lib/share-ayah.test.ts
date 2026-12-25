// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildAyahShareText, canShareAyah, copyAyah, shareAyah, shareOrigin } from '@/lib/share-ayah';

const native = vi.hoisted(() => ({ on: false, write: vi.fn(), share: vi.fn() }));
vi.mock('@/lib/platform', () => ({ isNativePlatform: () => native.on }));
vi.mock('@capacitor/clipboard', () => ({ Clipboard: { write: native.write } }));
vi.mock('@capacitor/share', () => ({ Share: { share: native.share } }));

const ayah = {
  arabic: 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ',
  translation: 'Allah, tidak ada tuhan selain Dia.',
  reference: 'QS. Al-Baqarah: 255',
  surahId: 2,
  ayah: 255,
};

function setNavigator(name: 'share' | 'clipboard', value: unknown) {
  Object.defineProperty(navigator, name, { value, configurable: true });
}

beforeEach(() => {
  native.on = false;
  native.write.mockReset().mockResolvedValue(undefined);
  native.share.mockReset().mockResolvedValue({});
});
afterEach(() => {
  vi.unstubAllEnvs();
  setNavigator('share', undefined);
});

describe('buildAyahShareText', () => {
  it('teks utuh, rujukan, dan tautan ke ayat', () => {
    expect(buildAyahShareText(ayah, 'https://contoh.id')).toBe(
      `${ayah.arabic}\n\n${ayah.translation}\n\nQS. Al-Baqarah: 255\nhttps://contoh.id/surah/2?ayah=255`,
    );
  });

  it('tanpa alamat situs, baris tautan hilang', () => {
    expect(buildAyahShareText(ayah, '')).not.toContain('http');
  });
});

describe('shareOrigin', () => {
  it('web memakai alamat halaman; APK memakai NEXT_PUBLIC_SITE_URL', () => {
    expect(shareOrigin()).toBe(window.location.origin);
    native.on = true;
    expect(shareOrigin()).toBe('');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://contoh.id/');
    expect(shareOrigin()).toBe('https://contoh.id');
  });
});

describe('salin & bagikan', () => {
  it('web: clipboard browser; ditolak → false', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNavigator('clipboard', { writeText });
    expect(await copyAyah(ayah)).toBe(true);
    expect(writeText.mock.calls[0]![0]).toContain(ayah.arabic);
    writeText.mockRejectedValue(new Error('NotAllowed'));
    expect(await copyAyah(ayah)).toBe(false);
  });

  it('APK: plugin Capacitor', async () => {
    native.on = true;
    expect(await copyAyah(ayah)).toBe(true);
    expect(native.write).toHaveBeenCalled();
    expect(await shareAyah(ayah)).toBe(true);
    expect(native.share).toHaveBeenCalled();
  });

  it('dibatalkan pengguna bukan kegagalan', async () => {
    setNavigator('share', vi.fn().mockRejectedValue(new DOMException('x', 'AbortError')));
    expect(await shareAyah(ayah)).toBe(true);
    native.on = true;
    native.share.mockRejectedValue(new Error('Share canceled'));
    expect(await shareAyah(ayah)).toBe(true);
    native.share.mockRejectedValue(new Error('gagal'));
    expect(await shareAyah(ayah)).toBe(false);
  });

  it('Bagikan hanya tersedia bila didukung', () => {
    expect(canShareAyah()).toBe(false);
    setNavigator('share', vi.fn());
    expect(canShareAyah()).toBe(true);
  });
});
