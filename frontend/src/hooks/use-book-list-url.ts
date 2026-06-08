import { useCallback, useMemo } from 'react';
import { ALL_GENRES_VALUE } from '@/lib/book-filters';
import type { BookListFilters, BookSortOption } from '@/types';
import { useUrlState, useUrlPatch } from '@/hooks/use-url-state';

export const BOOK_FILTER_URL_DEFAULTS = {
  genre: ALL_GENRES_VALUE,
  yearFrom: 0,
  yearTo: 0,
  sort: 'year_desc' as BookSortOption,
  page: 1,
  q: '',
};

export function useBookListUrlFilters() {
  const [genre] = useUrlState<string>('genre', BOOK_FILTER_URL_DEFAULTS.genre);
  const [yearFrom] = useUrlState<number>('yearFrom', BOOK_FILTER_URL_DEFAULTS.yearFrom);
  const [yearTo] = useUrlState<number>('yearTo', BOOK_FILTER_URL_DEFAULTS.yearTo);
  const [sort] = useUrlState<BookSortOption>('sort', BOOK_FILTER_URL_DEFAULTS.sort);
  const [currentPage] = useUrlState<number>('page', BOOK_FILTER_URL_DEFAULTS.page);
  const patchUrl = useUrlPatch();

  const normalizedGenre = genre === '' ? ALL_GENRES_VALUE : genre;

  const listFilters: BookListFilters = useMemo(
    () => ({
      genre: normalizedGenre !== ALL_GENRES_VALUE ? normalizedGenre : undefined,
      yearFrom: yearFrom > 0 ? yearFrom : undefined,
      yearTo: yearTo > 0 ? yearTo : undefined,
      sort,
    }),
    [normalizedGenre, yearFrom, yearTo, sort],
  );

  const hasActiveFilters =
    normalizedGenre !== ALL_GENRES_VALUE ||
    yearFrom > 0 ||
    yearTo > 0 ||
    sort !== BOOK_FILTER_URL_DEFAULTS.sort;

  const patchFilters = useCallback(
    (patch: Partial<BookListFilters>) => {
      const updates: Record<string, string | number> = { page: 1 };
      if (patch.genre !== undefined) updates.genre = patch.genre;
      if (patch.yearFrom !== undefined) updates.yearFrom = patch.yearFrom;
      if (patch.yearTo !== undefined) updates.yearTo = patch.yearTo;
      if (patch.sort !== undefined) updates.sort = patch.sort;
      patchUrl(updates, BOOK_FILTER_URL_DEFAULTS);
    },
    [patchUrl],
  );

  const clearFilters = useCallback(() => {
    patchUrl(
      {
        genre: BOOK_FILTER_URL_DEFAULTS.genre,
        yearFrom: BOOK_FILTER_URL_DEFAULTS.yearFrom,
        yearTo: BOOK_FILTER_URL_DEFAULTS.yearTo,
        sort: BOOK_FILTER_URL_DEFAULTS.sort,
        page: BOOK_FILTER_URL_DEFAULTS.page,
      },
      BOOK_FILTER_URL_DEFAULTS,
    );
  }, [patchUrl]);

  return {
    genre: normalizedGenre,
    yearFrom,
    yearTo,
    sort,
    currentPage,
    listFilters,
    hasActiveFilters,
    patchFilters,
    clearFilters,
    patchUrl,
  };
}
