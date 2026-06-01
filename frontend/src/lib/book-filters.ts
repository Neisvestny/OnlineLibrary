import type { Book, BookListFilters, BookSortOption } from '@/types';

export interface CatalogFilterOptions {
  genres: string[];
  minYear: number;
  maxYear: number;
}

/** Sentinel for Radix Select (empty string clears selection). */
export const ALL_GENRES_VALUE = 'all';

export function getCatalogFilterOptions(books: Book[] = []): CatalogFilterOptions {
  const genres = [...new Set(books.map((b) => b.genre).filter(Boolean))].sort();
  const years = books.map((b) => b.publishedYear).filter((y) => y > 0);

  return {
    genres,
    minYear: years.length > 0 ? Math.min(...years) : 1800,
    maxYear: years.length > 0 ? Math.max(...years) : new Date().getFullYear(),
  };
}

export function applyBookFilters(books: Book[], filters: BookListFilters): Book[] {
  const { genre, yearFrom, yearTo } = filters;

  return books.filter((book) => {
    if (genre && genre !== ALL_GENRES_VALUE && book.genre !== genre) {
      return false;
    }

    if (yearFrom && yearFrom > 0 && book.publishedYear < yearFrom) {
      return false;
    }

    if (yearTo && yearTo > 0 && book.publishedYear > yearTo) {
      return false;
    }

    return true;
  });
}

export function sortBooks(books: Book[], sort: BookSortOption = 'year_desc'): Book[] {
  const sorted = [...books];

  switch (sort) {
    case 'year_asc':
      return sorted.sort((a, b) => a.publishedYear - b.publishedYear);
    case 'likes_desc':
      return sorted.sort((a, b) => b.likesCount - a.likesCount);
    case 'title_asc':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case 'year_desc':
    default:
      return sorted.sort((a, b) => b.publishedYear - a.publishedYear);
  }
}

export function applyBookListPipeline(
  books: Book[],
  filters: BookListFilters,
): Book[] {
  const filtered = applyBookFilters(books, filters);
  return sortBooks(filtered, filters.sort ?? 'year_desc');
}

export const SORT_OPTIONS: { value: BookSortOption; label: string }[] = [
  { value: 'year_desc', label: 'Newest first' },
  { value: 'year_asc', label: 'Oldest first' },
  { value: 'likes_desc', label: 'Most liked' },
  { value: 'title_asc', label: 'Title A–Z' },
];
