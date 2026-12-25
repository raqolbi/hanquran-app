/**
 * Catatan "ajakan Threads sudah selesai". Dulu dipakai gerbang saat pertama
 * membuka aplikasi (`docs/34`), kini kartu di Beranda (`docs/66` §5). Kuncinya
 * tetap sama supaya pengguna lama tidak diajak dua kali.
 */
export const THREADS_GATE_STORAGE_KEY = 'hanquran:threads-gate-completed';

interface CompletedRecord {
  completedAt: number;
}

function isCompletedRecord(value: unknown): value is CompletedRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const completedAt = (value as CompletedRecord).completedAt;
  return typeof completedAt === 'number' && Number.isFinite(completedAt);
}

/** True jika ajakan Threads sudah dibuka atau ditutup di origin ini. */
export function isThreadsGateCompleted(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    const raw = window.localStorage.getItem(THREADS_GATE_STORAGE_KEY);
    if (!raw) {
      return false;
    }

    return isCompletedRecord(JSON.parse(raw));
  } catch {
    return false;
  }
}

/** Simpan status selesai. `false` bila storage tidak tersedia. */
export function completeThreadsGate(now = Date.now()): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const record: CompletedRecord = { completedAt: now };
  try {
    window.localStorage.setItem(
      THREADS_GATE_STORAGE_KEY,
      JSON.stringify(record),
    );
    return true;
  } catch {
    return false;
  }
}

/** Untuk pengujian. */
export function clearThreadsGateCompletion(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.removeItem(THREADS_GATE_STORAGE_KEY);
  } catch {
    // Storage tidak tersedia — tidak ada yang perlu dihapus.
  }
}
