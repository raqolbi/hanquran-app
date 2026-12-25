/**
 * Salin & bagikan satu ayat (`docs/66` §4). Teks Arab dan terjemahan dikirim
 * apa adanya dari dataset — tidak dipotong dan tidak diubah.
 */

import { Clipboard } from '@capacitor/clipboard';
import { Share } from '@capacitor/share';

import { isNativePlatform } from '@/lib/platform';

export interface AyahShareInput {
  arabic: string;
  translation?: string;
  /** Rujukan siap tampil, mis. "QS. Al-Baqarah: 255". */
  reference: string;
  surahId: number;
  ayah: number;
}

/**
 * Alamat situs untuk tautan yang dibagikan. Di APK `location.origin` adalah
 * `https://localhost`, jadi dipakai `NEXT_PUBLIC_SITE_URL`; kosong → tanpa tautan.
 */
export function shareOrigin(): string {
  if (typeof window === 'undefined') return '';
  if (!isNativePlatform()) return window.location.origin;
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim().replace(/\/+$/, '');
  return /^https:\/\//.test(site) ? site : '';
}

export function buildAyahShareText(input: AyahShareInput, origin = shareOrigin()): string {
  const source = [
    input.reference,
    // Selalu alamat web, bukan `routes.surah` (di APK berakhiran `.html`).
    origin ? `${origin}/surah/${input.surahId}?ayah=${input.ayah}` : '',
  ].filter(Boolean);
  return [input.arabic, input.translation, source.join('\n')].filter(Boolean).join('\n\n');
}

/** Menu bagikan tersedia di APK dan browser yang mendukung Web Share. */
export function canShareAyah(): boolean {
  if (isNativePlatform()) return true;
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

/** `false` bila papan klip ditolak. */
export async function copyAyah(input: AyahShareInput): Promise<boolean> {
  const text = buildAyahShareText(input);
  try {
    if (isNativePlatform()) {
      await Clipboard.write({ string: text });
    } else {
      await navigator.clipboard.writeText(text);
    }
    return true;
  } catch {
    return false;
  }
}

function isCancelled(error: unknown): boolean {
  // `DOMException` tidak selalu turunan `Error`, jadi baca propertinya saja.
  const { name, message } = (error ?? {}) as { name?: string; message?: string };
  return name === 'AbortError' || /cancel/i.test(message ?? '');
}

/** `false` hanya bila menu bagikan gagal dibuka; batal oleh pengguna bukan kegagalan. */
export async function shareAyah(input: AyahShareInput): Promise<boolean> {
  const text = buildAyahShareText(input);
  try {
    if (isNativePlatform()) {
      await Share.share({ title: input.reference, text });
    } else {
      await navigator.share({ title: input.reference, text });
    }
    return true;
  } catch (error) {
    return isCancelled(error);
  }
}
