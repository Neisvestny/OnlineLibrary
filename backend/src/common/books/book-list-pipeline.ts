import {
  PaginatedResult,
  toPaginatedResult,
} from '../dto/pagination.dto';
import { BookSortOption } from './book-sort';

export interface BookListFilterInput {
  q?: string;
  genre?: string;
  yearFrom?: number;
  yearTo?: number;
  sort?: BookSortOption;
}

export interface CatalogFacets {
  genres: string[];
  minYear: number;
  maxYear: number;
}

export interface BookLikeFields {
  title: string;
  authors: string[];
  genre: string;
  publishedYear: number;
  likesCount?: number;
}

const ALL_GENRES = 'all';

export function matchesQuery(book: BookLikeFields, q?: string): boolean {
  const needle = q?.trim().toLowerCase() ?? '';
  if (!needle) {
    return true;
  }

  return (
    book.title.toLowerCase().includes(needle) ||
    book.authors.some((author) => author.toLowerCase().includes(needle))
  );
}

export function buildFacets(books: BookLikeFields[]): CatalogFacets {
  const genres = [
    ...new Set(books.map((b) => b.genre).filter((g) => Boolean(g))),
  ].sort((a, b) => a.localeCompare(b));

  const years = books.map((b) => b.publishedYear).filter((y) => y > 0);

  return {
    genres,
    minYear: years.length > 0 ? Math.min(...years) : 1800,
    maxYear:
      years.length > 0 ? Math.max(...years) : new Date().getFullYear(),
  };
}

export function filterBooks<T extends BookLikeFields>(
  books: T[],
  filters: BookListFilterInput,
): T[] {
  const { genre, yearFrom, yearTo, q } = filters;

  return books.filter((book) => {
    if (!matchesQuery(book, q)) {
      return false;
    }

    if (genre && genre !== ALL_GENRES && book.genre !== genre) {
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

export function sortBooks<T extends BookLikeFields>(
  books: T[],
  sort: BookSortOption = 'year_desc',
): T[] {
  const sorted = [...books];

  switch (sort) {
    case 'year_asc':
      return sorted.sort((a, b) => a.publishedYear - b.publishedYear);
    case 'likes_desc':
      return sorted.sort(
        (a, b) => (b.likesCount ?? 0) - (a.likesCount ?? 0),
      );
    case 'title_asc':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case 'year_desc':
    default:
      return sorted.sort((a, b) => b.publishedYear - a.publishedYear);
  }
}

export function applyBookListPipeline<T extends BookLikeFields>(
  books: T[],
  filters: BookListFilterInput,
): T[] {
  const filtered = filterBooks(books, filters);
  return sortBooks(filtered, filters.sort ?? 'year_desc');
}

export interface PaginatedBooksResult<T> extends PaginatedResult<T> {
  facets: CatalogFacets;
}

export function toPaginatedBooksResult<T>(
  data: T[],
  total: number,
  page: number,
  pageSize: number,
  facets: CatalogFacets,
): PaginatedBooksResult<T> {
  return {
    ...toPaginatedResult(data, total, page, pageSize),
    facets,
  };
}

export function paginateBooks<T extends BookLikeFields>(
  books: T[],
  filters: BookListFilterInput,
  page: number,
  pageSize: number,
): PaginatedBooksResult<T> {
  const facets = buildFacets(books);
  const processed = applyBookListPipeline(books, filters);
  const start = (page - 1) * pageSize;
  const data = processed.slice(start, start + pageSize);
  return toPaginatedBooksResult(
    data,
    processed.length,
    page,
    pageSize,
    facets,
  );
}
