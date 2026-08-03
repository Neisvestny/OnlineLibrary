export const BOOK_SORT_OPTIONS = [
  'year_desc',
  'year_asc',
  'likes_desc',
  'title_asc',
] as const;

export type BookSortOption = (typeof BOOK_SORT_OPTIONS)[number];
