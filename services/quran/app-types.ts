export type RevelationType = 'Meccan' | 'Medinan';

export interface SurahAyah {
  number: number;
  arabic: string;
  translation: string;
  transliteration: string;
}

export interface SurahSummary {
  number: number;
  arabicName: string;
  /** Nama Latin untuk tampilan: ejaan Indonesia (`id`) atau Tanzil (`en`). */
  englishName: string;
  /** Kedua ejaan nama Latin, untuk pencarian & paint pertama. */
  latinNames?: { id: string; en: string };
  meaning: string;
  /** Arti dalam kedua bahasa UI — dipakai paint pertama (docs/21 F8). */
  meaningTranslations?: { id: string; en: string };
  ayahCount: number;
  type: RevelationType;
}

export interface SurahData extends SurahSummary {
  ayahs: SurahAyah[];
}

export interface Reciter {
  id: string;
  name: string;
  /** Rekaman metode belajar (Muallim) — cocok untuk menghafal. */
  memorization?: boolean;
}
