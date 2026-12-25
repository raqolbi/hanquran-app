/**
 * Ajakan di Beranda (`docs/66` §6.3): pasang PWA, aplikasi Android, Threads.
 * Paling banyak satu tampil dalam satu waktu, dan setelah satu ditutup ajakan
 * lain menunggu tanggal berikutnya. Semua catatan hanya di `localStorage`.
 */

import { isThreadsGateCompleted } from '@/lib/threads-gate';

export type HomeInviteKind = 'install' | 'androidApp' | 'threads';

export const ANDROID_APP_INVITE_MIN_DAYS = 3;
export const THREADS_INVITE_MIN_DAYS = 7;
export const HOME_INVITES_STORAGE_KEY = 'hanquran:home-invites';

export interface HomeInvitesRecord {
  /** Jumlah tanggal berbeda saat Beranda dibuka. */
  usageDays: number;
  /** Tanggal lokal terakhir yang dihitung (`YYYY-MM-DD`). */
  lastDay: string;
  /** Tanggal ajakan terakhir ditutup atau dibuka. */
  closedOn?: string;
  /** Ajakan aplikasi Android sudah ditutup atau dibuka. */
  androidAppClosed?: boolean;
}

const EMPTY_RECORD: HomeInvitesRecord = { usageDays: 0, lastDay: '' };

export function localDay(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function readHomeInvites(): HomeInvitesRecord {
  if (typeof window === 'undefined') return EMPTY_RECORD;
  try {
    const value: unknown = JSON.parse(
      window.localStorage.getItem(HOME_INVITES_STORAGE_KEY) ?? 'null',
    );
    if (!value || typeof value !== 'object') return EMPTY_RECORD;
    const record = value as Partial<HomeInvitesRecord>;
    if (typeof record.usageDays !== 'number' || typeof record.lastDay !== 'string') {
      return EMPTY_RECORD;
    }
    return record as HomeInvitesRecord;
  } catch {
    return EMPTY_RECORD;
  }
}

function writeHomeInvites(record: HomeInvitesRecord): void {
  try {
    window.localStorage.setItem(HOME_INVITES_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage diblokir: hitungan tidak bertambah, jadi ajakan tidak tampil.
  }
}

/** Catat hari pemakaian (sekali per tanggal) dan kembalikan catatan terbaru. */
export function recordUsageDay(today = localDay()): HomeInvitesRecord {
  const record = readHomeInvites();
  if (record.lastDay === today) return record;
  writeHomeInvites({ ...record, usageDays: record.usageDays + 1, lastDay: today });
  return readHomeInvites();
}

/** Tandai ajakan selesai (ditutup atau dibuka). */
export function closeHomeInvite(kind: HomeInviteKind, today = localDay()): void {
  writeHomeInvites({
    ...readHomeInvites(),
    closedOn: today,
    ...(kind === 'androidApp' ? { androidAppClosed: true } : {}),
  });
}

export function isAndroidDevice(): boolean {
  return typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
}

/** Ajakan selain pemasangan PWA yang boleh tampil hari ini. */
export function resolveHomeInvite(input: {
  record: HomeInvitesRecord;
  today: string;
  androidDevice: boolean;
  androidAppUrl: string;
  threadsUrl: string;
  threadsClosed?: boolean;
}): Exclude<HomeInviteKind, 'install'> | null {
  const { record } = input;
  if (record.closedOn === input.today) return null;
  if (
    input.androidAppUrl &&
    input.androidDevice &&
    !record.androidAppClosed &&
    record.usageDays >= ANDROID_APP_INVITE_MIN_DAYS
  ) {
    return 'androidApp';
  }
  const threadsClosed = input.threadsClosed ?? isThreadsGateCompleted();
  if (input.threadsUrl && !threadsClosed && record.usageDays >= THREADS_INVITE_MIN_DAYS) {
    return 'threads';
  }
  return null;
}
