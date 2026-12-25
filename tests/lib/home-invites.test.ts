// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';

import {
  HOME_INVITES_STORAGE_KEY,
  closeHomeInvite,
  localDay,
  readHomeInvites,
  recordUsageDay,
  resolveHomeInvite,
} from '@/lib/home-invites';

beforeEach(() => window.localStorage.clear());

const base = {
  today: '2026-12-25',
  androidDevice: true,
  androidAppUrl: 'https://contoh.id/app',
  threadsUrl: 'https://www.threads.com/@akun',
  threadsClosed: false,
};
const days = (usageDays: number, extra = {}) => ({ usageDays, lastDay: '2026-12-25', ...extra });

describe('hari pemakaian', () => {
  it('dihitung sekali per tanggal', () => {
    recordUsageDay('2026-12-25');
    recordUsageDay('2026-12-25');
    expect(readHomeInvites().usageDays).toBe(1);
    expect(recordUsageDay('2026-12-26').usageDays).toBe(2);
  });

  it('catatan rusak dianggap kosong', () => {
    window.localStorage.setItem(HOME_INVITES_STORAGE_KEY, '{');
    expect(readHomeInvites().usageDays).toBe(0);
    window.localStorage.setItem(HOME_INVITES_STORAGE_KEY, '{"usageDays":"9"}');
    expect(readHomeInvites().usageDays).toBe(0);
  });

  it('memakai tanggal lokal', () => {
    expect(localDay(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
  });

  it('menutup ajakan tidak mengubah hitungan', () => {
    recordUsageDay('2026-12-25');
    closeHomeInvite('androidApp', '2026-12-25');
    expect(readHomeInvites()).toMatchObject({
      usageDays: 1,
      closedOn: '2026-12-25',
      androidAppClosed: true,
    });
  });
});

describe('resolveHomeInvite', () => {
  it('pengguna baru tidak diajak apa pun', () => {
    expect(resolveHomeInvite({ ...base, record: days(1) })).toBeNull();
    expect(resolveHomeInvite({ ...base, record: days(2) })).toBeNull();
  });

  it('aplikasi Android mulai hari ke-3, hanya di Android', () => {
    expect(resolveHomeInvite({ ...base, record: days(3) })).toBe('androidApp');
    expect(resolveHomeInvite({ ...base, androidDevice: false, record: days(3) })).toBeNull();
    expect(resolveHomeInvite({ ...base, androidAppUrl: '', record: days(3) })).toBeNull();
  });

  it('Threads mulai hari ke-7, setelah aplikasi Android selesai', () => {
    expect(resolveHomeInvite({ ...base, record: days(7) })).toBe('androidApp');
    const closed = days(7, { androidAppClosed: true, closedOn: '2026-12-24' });
    expect(resolveHomeInvite({ ...base, record: closed })).toBe('threads');
    expect(resolveHomeInvite({ ...base, threadsClosed: true, record: closed })).toBeNull();
    expect(resolveHomeInvite({ ...base, threadsUrl: '', record: closed })).toBeNull();
  });

  it('setelah satu ajakan ditutup, yang lain menunggu besok', () => {
    const record = days(9, { androidAppClosed: true, closedOn: '2026-12-25' });
    expect(resolveHomeInvite({ ...base, record })).toBeNull();
  });
});
