// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import {
  clearThreadsGateCompletion,
  completeThreadsGate,
  isThreadsGateCompleted,
} from '@/lib/threads-gate';

describe('lib/threads-gate', () => {
  afterEach(() => {
    clearThreadsGateCompletion();
  });

  it('menganggap belum completed jika flag kosong', () => {
    expect(isThreadsGateCompleted()).toBe(false);
  });

  it('menyimpan dan membaca flag completed tanpa TTL', () => {
    const now = 1_700_000_000_000;

    completeThreadsGate(now);
    expect(isThreadsGateCompleted()).toBe(true);
  });

  it('menganggap belum completed jika JSON rusak', () => {
    window.localStorage.setItem('hanquran:threads-gate-completed', '{');
    expect(isThreadsGateCompleted()).toBe(false);

    window.localStorage.setItem(
      'hanquran:threads-gate-completed',
      JSON.stringify({ completedAt: 'kemarin' }),
    );
    expect(isThreadsGateCompleted()).toBe(false);
  });
});

describe('completeThreadsGate — storage diblokir', () => {
  it('tidak melempar error dan mengembalikan false', async () => {
    const { completeThreadsGate: complete } = await import('@/lib/threads-gate');
    const { vi } = await import('vitest');
    const spy = vi
      .spyOn(Object.getPrototypeOf(window.localStorage), 'setItem')
      .mockImplementation(() => {
        throw new DOMException('blocked', 'SecurityError');
      });
    try {
      expect(() => complete()).not.toThrow();
      expect(complete()).toBe(false);
    } finally {
      spy.mockRestore();
    }
  });
});
