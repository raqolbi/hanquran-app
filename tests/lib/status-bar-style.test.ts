import { describe, expect, it } from 'vitest';

import {
  HOME_STATUS_BAR_COLOR,
  PAGE_STATUS_BAR_COLOR,
  resolveStatusBarColor,
  resolveStatusBarIcons,
} from '@/lib/status-bar-style';

describe('resolveStatusBarIcons', () => {
  it('Android lama: status bar mengikuti halaman', () => {
    expect(resolveStatusBarIcons({ pathname: '/', edgeToEdge: false })).toBe('light');
    expect(resolveStatusBarColor('/')).toBe(HOME_STATUS_BAR_COLOR);
    expect(resolveStatusBarIcons({ pathname: '/settings', edgeToEdge: false })).toBe('dark');
    expect(resolveStatusBarColor('/settings.html')).toBe(PAGE_STATUS_BAR_COLOR);
    expect(resolveStatusBarColor('/surah/1')).toBe(PAGE_STATUS_BAR_COLOR);
  });

  it('edge-to-edge: Beranda bergradien memakai ikon terang', () => {
    expect(resolveStatusBarIcons({ pathname: '/', edgeToEdge: true })).toBe('light');
    expect(resolveStatusBarIcons({ pathname: '/index.html', edgeToEdge: true })).toBe('light');
  });

  it('edge-to-edge: subhalaman berlatar putih memakai ikon gelap', () => {
    expect(resolveStatusBarIcons({ pathname: '/settings.html', edgeToEdge: true })).toBe('dark');
    expect(resolveStatusBarIcons({ pathname: '/surah/1', edgeToEdge: true })).toBe('dark');
    expect(resolveStatusBarIcons({ pathname: '/murotal.html', edgeToEdge: true })).toBe('dark');
  });
});
