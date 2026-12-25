/**
 * Tombol Back menutup lapisan yang terbuka lebih dulu.
 *
 * Dialog, drawer, menu, dan select memakai Base UI: popup yang terbuka diberi atribut
 * `data-open` dan tertutup saat menerima Escape. Jadi Back cukup mengirim Escape ke popup
 * terbuka paling atas, tanpa mengubah tiap dialog. Gerbang wajib
 * (gerbang Threads) memang tidak memakai Base UI dan sengaja tidak ikut tertutup.
 */

const OPEN_POPUP_SELECTOR = [
  '[data-open][role="dialog"]',
  '[data-open][role="alertdialog"]',
  '[data-open][role="menu"]',
  '[data-open][role="listbox"]',
].join(', ');

/** Popup Base UI terbuka paling atas (terakhir di DOM, tidak sedang animasi menutup). */
export function topOpenPopup(root: ParentNode = document): HTMLElement | null {
  const popups = Array.from(root.querySelectorAll<HTMLElement>(OPEN_POPUP_SELECTOR)).filter(
    (el) => !el.hasAttribute('data-ending-style'),
  );
  return popups.at(-1) ?? null;
}

/** Tutup popup teratas; `true` bila ada yang ditutup (Back tidak diteruskan). */
export function closeTopBackLayer(root: ParentNode = document): boolean {
  const popup = topOpenPopup(root);
  if (!popup) return false;
  popup.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }),
  );
  return true;
}
