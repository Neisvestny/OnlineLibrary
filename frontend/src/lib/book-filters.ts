import type { BookSortOption, CatalogFacets } from '@/types';

export interface CatalogFilterOptions {
  genres: string[];
  minYear: number;
  maxYear: number;
}

/** Sentinel for Radix Select (empty string clears selection). */
export const ALL_GENRES_VALUE = 'all';

export function facetsToToolbarOptions(
  facets?: CatalogFacets,
): CatalogFilterOptions {
  if (!facets) {
    return {
      genres: [],
      minYear: 1800,
      maxYear: new Date().getFullYear(),
    };
  }

  return {
    genres: facets.genres,
    minYear: facets.minYear,
    maxYear: facets.maxYear,
  };
}

export const SORT_OPTIONS: { value: BookSortOption; label: string }[] = [
  { value: 'year_desc', label: 'Newest first' },
  { value: 'year_asc', label: 'Oldest first' },
  { value: 'likes_desc', label: 'Most liked' },
  { value: 'title_asc', label: 'Title A–Z' },
];
