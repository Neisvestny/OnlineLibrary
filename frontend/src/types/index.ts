export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  /** Image URL (http/https). null = initials fallback */
  avatarUrl: string | null;
}

export interface Book {
  id: string;
  title: string;
  authors: string[];
  description: string;
  coverUrl: string;
  likesCount: number;
  isLikedByUser: boolean;
  readingStatus: ReadingStatus | null;
  publishedYear: number;
  isbn: string;
  pages: number;
  genre: string;
  readUrl?: string;
}

export type ReadingStatus = 'want_to_read' | 'reading_now' | 'finished';

export const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  want_to_read: 'Want to Read',
  reading_now: 'Reading Now',
  finished: 'Finished',
};

export interface Comment {
  id: string;
  bookId: string;
  userId: string;
  username: string;
  /** Resolved from user profile when comments are loaded */
  avatarUrl?: string | null;
  content: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets?: CatalogFacets;
}

export interface CatalogFacets {
  genres: string[];
  minYear: number;
  maxYear: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export type BookSortOption = 'year_desc' | 'year_asc' | 'likes_desc' | 'title_asc';

export interface BookListFilters {
  genre?: string;
  yearFrom?: number;
  yearTo?: number;
  sort?: BookSortOption;
}

export interface BooksSearchParams extends BookListFilters {
  q?: string;
  author?: string;
  page?: number;
  pageSize?: number;
}

export interface UserCollectionSearchParams extends BookListFilters {
  q?: string;
  collection: 'liked' | 'reading_list' | 'both';
  page?: number;
  pageSize?: number;
}

export interface ReadingListParams extends BookListFilters {
  status?: ReadingStatus;
  page?: number;
  pageSize?: number;
  q?: string;
}

export interface LikedBooksParams extends BookListFilters {
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface CommentsParams {
  bookId: string;
  page?: number;
  pageSize?: number;
}

export interface CreateCommentRequest {
  bookId: string;
  content: string;
}

export interface UpdateCommentRequest {
  commentId: string;
  content: string;
}

export interface UpdateReadingStatusRequest {
  bookId: string;
  status: ReadingStatus | null;
}

export interface UpdateUsernameRequest {
  username: string;
}

export interface UpdateAvatarRequest {
  avatarUrl: string | null;
}

export interface UpdatePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
