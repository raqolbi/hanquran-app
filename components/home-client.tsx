'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';

import { Header } from '@/components/header';
import { ContinueReadingSection } from '@/components/continue-reading';
import { HomeInvites } from '@/components/home-invites';
import { JuzList } from '@/components/juz-list';
import { VerseLinkRow } from '@/components/verse-link-row';
import { SearchInput } from '@/components/search-input';
import { FilterChips } from '@/components/filter-chips';
import { HomeFooter } from '@/components/home-footer';
import { LazySurahCard } from '@/components/lazy-surah-card';
import { DataLoadErrorFallback } from '@/components/shared/ErrorFallback';
import { useSurahList } from '@/hooks/use-surah-list';
import { matchesSurahSearch } from '@/lib/surah-search';
import { parseVerseReference } from '@/lib/verse-reference';
import type { SurahSummary } from '@/services/quran';
import { showAppToast } from '@/lib/app-toast';
import { useUserStore } from '@/stores/userStore';

interface HomeClientProps {
  /** Ringkasan 114 surat dari server (docs/36 §3) — juga seed offline. */
  initialSurahs: SurahSummary[];
}

/**
 * Bagian interaktif beranda (pencarian, filter, favorit). Daftar surat
 * di-render dari seed server agar HTML awal sudah berisi tautan & judul
 * semua surat; state pengguna tetap di klien.
 */
export function HomeClient({ initialSurahs }: HomeClientProps) {
  const t = useTranslations('errors');
  const tHome = useTranslations('home');
  const tLoading = useTranslations('loading');
  const tJump = useTranslations('jump');
  const { surahs, loading, error, retry } = useSurahList(initialSurahs);
  const favorites = useUserStore((s) => s.favorites);
  const toggleFavorite = useUserStore((s) => s.toggleFavorite);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  // Turunkan status favorit dari slice `favorites` yang di-subscribe, BUKAN
  // dari `isFavorite()` — fungsi itu membaca `get()` (state live Dexie) saat
  // hidrasi, sedangkan slice memakai `getInitialState()` (sama dengan SSR).
  // Membaca state live saat hidrasi memicu hydration mismatch pada ikon hati.
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const filteredSurahs = useMemo(() => {
    return surahs.filter((surah) => {
      const matchesSearch = matchesSurahSearch(searchQuery, surah);
      const matchesFilter =
        // Daftar juz hanya tampil tanpa kata kunci; saat mencari, cari semua surat.
        selectedFilter !== 'favorites' ||
        favoriteSet.has(surah.number);
      return matchesSearch && matchesFilter;
    });
  }, [surahs, searchQuery, selectedFilter, favoriteSet]);

  const surahsWithFavorites = filteredSurahs.map((surah) => ({
    ...surah,
    isFavorited: favoriteSet.has(surah.number),
  }));

  const reference = useMemo(
    () => parseVerseReference(searchQuery, surahs),
    [searchQuery, surahs],
  );
  const referenceSurah = reference
    ? surahs.find((surah) => surah.number === reference.surahId)
    : undefined;
  const showJuzList = selectedFilter === 'juz' && !searchQuery.trim();

  const emptyMessage =
    selectedFilter === 'favorites' && !searchQuery
      ? tHome('favoritesEmpty')
      : t('noSearchResults');

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="relative z-10 -mt-3 rounded-t-[1.75rem] bg-background pb-8 shadow-[0_-4px_24px_rgba(0,0,0,0.05)] sm:pb-12 sm:-mt-4 sm:rounded-t-[2rem]">
        <div className="max-w-3xl mx-auto space-y-6 px-4 pt-8 sm:px-6 sm:pt-10">
          {/* Cari surat selalu terlihat tanpa menggulir. */}
          <SearchInput onSearch={setSearchQuery} />

          <ContinueReadingSection surahs={surahs} />

          <HomeInvites />

          <FilterChips onFilterChange={setSelectedFilter} />

          <div>
          {loading ? (
            <p className="py-12 text-center text-muted-foreground">{tLoading('surahList')}</p>
          ) : error ? (
            <DataLoadErrorFallback
              message={error}
              onRetry={retry}
              variant="inline"
              showHomeButton={false}
            />
          ) : showJuzList ? (
            <JuzList surahs={surahs} />
          ) : (
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {reference && referenceSurah ? (
                <div className="col-span-full">
                  <VerseLinkRow
                    surahId={reference.surahId}
                    ayah={reference.ayah}
                    leading={reference.juz ?? reference.surahId}
                    title={
                      reference.juz
                        ? tJump('openJuz', { juz: reference.juz })
                        : tJump('openAyah', { surah: referenceSurah.englishName, ayah: reference.ayah })
                    }
                    subtitle={
                      reference.juz
                        ? tJump('juzFrom', { surah: referenceSurah.englishName, ayah: reference.ayah })
                        : tJump('ayahOf', { ayah: reference.ayah, total: referenceSurah.ayahCount })
                    }
                  />
                </div>
              ) : null}
              {surahsWithFavorites.length > 0 ? (
                surahsWithFavorites.map((surah) => (
                  <LazySurahCard
                    key={surah.number}
                    number={surah.number}
                    arabicName={surah.arabicName}
                    englishName={surah.englishName}
                    latinNames={surah.latinNames}
                    meaning={surah.meaning}
                    meaningTranslations={surah.meaningTranslations}
                    ayahCount={surah.ayahCount}
                    type={surah.type}
                    isFavorited={surah.isFavorited}
                    onToggleFavorite={() =>
                      toggleFavorite(surah.number).catch(() =>
                        showAppToast(t('saveFavoriteFailed')),
                      )
                    }
                  />
                ))
              ) : reference ? null : (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <svg
                    className="w-12 h-12 text-muted-foreground mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <p className="text-muted-foreground">{emptyMessage}</p>
                </div>
              )}
            </div>
          )}
          </div>

          <HomeFooter />
        </div>
      </main>
    </div>
  );
}
