// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { scrollToAyah } from '@/lib/ayah-scroll';

describe('scrollToAyah', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('scroll ke kartu ayat yang ada di DOM', () => {
    const card = document.createElement('div');
    card.id = 'ayah-3';
    document.body.appendChild(card);
    const scrollSpy = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => {});

    expect(scrollToAyah(3, 0)).toBe(true);
    expect(scrollSpy).toHaveBeenCalledTimes(1);
  });

  it('halaman di atas & ayat sudah terlihat utuh → tidak digulir', () => {
    const card = document.createElement('div');
    card.id = 'ayah-1';
    document.body.appendChild(card);
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({
      top: 360, bottom: 600, height: 240, left: 0, right: 360, width: 360, x: 0, y: 360, toJSON: () => ({}),
    } as DOMRect);
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    expect(scrollToAyah(1, 150)).toBe(true);
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it('ayat di bawah pemutar tetap digulir', () => {
    const card = document.createElement('div');
    card.id = 'ayah-5';
    document.body.appendChild(card);
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({
      top: 700, bottom: 900, height: 200, left: 0, right: 360, width: 360, x: 0, y: 700, toJSON: () => ({}),
    } as DOMRect);
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    expect(scrollToAyah(5, 150)).toBe(true);
    expect(scrollSpy).toHaveBeenCalledTimes(1);
  });

  it('tidak scroll bila kartu ayat belum dirender', () => {
    const scrollSpy = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => {});

    expect(scrollToAyah(42, 0)).toBe(false);
    expect(scrollSpy).not.toHaveBeenCalled();
  });
});
