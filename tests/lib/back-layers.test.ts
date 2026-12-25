// @vitest-environment jsdom
/**: Back menutup popup Base UI teratas lebih dulu. */
import { afterEach, describe, expect, it, vi } from 'vitest';

import { closeTopBackLayer, topOpenPopup } from '@/lib/back-layers';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('back-layers', () => {
  it('tanpa popup terbuka → tidak menangani Back', () => {
    document.body.innerHTML = '<div role="dialog" data-closed></div><div role="dialog" aria-modal="true"></div>';
    expect(topOpenPopup()).toBeNull();
    expect(closeTopBackLayer()).toBe(false);
  });

  it('mengirim Escape ke popup terbuka paling atas saja', () => {
    document.body.innerHTML =
      '<div id="a" role="dialog" data-open></div><div id="b" role="listbox" data-open></div>' +
      '<div id="c" role="dialog" data-open data-ending-style></div>';
    const a = vi.fn();
    const b = vi.fn();
    document.getElementById('a')!.addEventListener('keydown', (e) => a(e.key));
    document.getElementById('b')!.addEventListener('keydown', (e) => b(e.key));
    const onDocument = vi.fn();
    document.addEventListener('keydown', (e) => onDocument(e.key));

    expect(closeTopBackLayer()).toBe(true);
    expect(b).toHaveBeenCalledWith('Escape');
    expect(a).not.toHaveBeenCalled();
    // Bubbling sampai document (tempat Base UI mendengarkan Escape).
    expect(onDocument).toHaveBeenCalledWith('Escape');
  });

  it('gerbang wajib tanpa data-open (Threads) tidak ditutup', () => {
    document.body.innerHTML = '<div role="dialog" aria-modal="true" data-threads-gate-overlay></div>';
    expect(closeTopBackLayer()).toBe(false);
  });
});
