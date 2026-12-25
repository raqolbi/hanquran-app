import { describe, expect, it } from 'vitest';

import {
  isRootAppPath,
  normalizeAppPathname,
  resolveAndroidBackAction,
  shouldExitOnBack,
} from '@/lib/android-back';

describe('normalizeAppPathname', () => {
  it('menormalisasi static export .html dan trailing slash', () => {
    expect(normalizeAppPathname('/surah/1.html')).toBe('/surah/1');
    expect(normalizeAppPathname('/settings/about.html')).toBe('/settings/about');
    expect(normalizeAppPathname('/surah/1/')).toBe('/surah/1');
    expect(normalizeAppPathname('/index.html')).toBe('/');
    expect(normalizeAppPathname('/')).toBe('/');
  });
});

describe('isRootAppPath', () => {
  it('hanya true untuk beranda', () => {
    expect(isRootAppPath('/')).toBe(true);
    expect(isRootAppPath('/index.html')).toBe(true);
    expect(isRootAppPath('/surah/1.html')).toBe(false);
    expect(isRootAppPath('/settings')).toBe(false);
  });
});

describe('resolveAndroidBackAction', () => {
  it('mengutamakan history.back jika WebView bisa mundur', () => {
    expect(
      resolveAndroidBackAction({ pathname: '/surah/1.html', canGoBack: true }),
    ).toBe('history_back');
  });

  it('Beranda adalah akar: Back keluar walau ada riwayat', () => {
    expect(resolveAndroidBackAction({ pathname: '/', canGoBack: true })).toBe(
      'exit_app',
    );
  });

  it('keluar aplikasi di beranda tanpa history', () => {
    expect(
      resolveAndroidBackAction({ pathname: '/', canGoBack: false }),
    ).toBe('exit_app');
  });

  it('ke beranda jika deep-link tanpa history', () => {
    expect(
      resolveAndroidBackAction({
        pathname: '/settings/about.html',
        canGoBack: false,
      }),
    ).toBe('go_home');
  });
});

describe('shouldExitOnBack', () => {
  it('Back pertama tidak keluar; Back kedua dalam 2 detik keluar', () => {
    expect(shouldExitOnBack(null, 1000)).toBe(false);
    expect(shouldExitOnBack(1000, 2500)).toBe(true);
    expect(shouldExitOnBack(1000, 3000)).toBe(true);
  });

  it('lewat 2 detik atau jam mundur dihitung Back pertama lagi', () => {
    expect(shouldExitOnBack(1000, 3001)).toBe(false);
    expect(shouldExitOnBack(5000, 1000)).toBe(false);
  });
});
