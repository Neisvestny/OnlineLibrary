import type { Book, Comment, PaginatedResponse, ReadingStatus, User } from '@/types';

export interface ApiUser {
  id: string;
  username: string;
  email: string;
  createdAt?: string;
  avatarUrl?: string | null;
}

export interface ApiBook {
  id: string;
  title: string;
  authors: string[];
  description?: string;
  coverUrl?: string;
  likesCount?: number;
  isLikedByUser?: boolean;
  readingStatus?: ReadingStatus | null;
  publishedYear?: number;
  isbn?: string;
  pages?: number;
  genre?: string;
  readUrl?: string;
}

export interface ApiComment {
  id: string;
  bookId: string;
  userId: string;
  username: string;
  avatarUrl?: string | null;
  content: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface ApiCatalogFacets {
  genres: string[];
  minYear: number;
  maxYear: number;
}

export interface ApiPaginatedBooks extends PaginatedResponse<ApiBook> {
  facets?: ApiCatalogFacets;
}

export function mapUser(raw: ApiUser): User {
  return {
    id: raw.id,
    username: raw.username,
    email: raw.email ?? `${raw.username}@library.local`,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    avatarUrl: raw.avatarUrl ?? null,
  };
}

export function mapBook(raw: ApiBook): Book {
  const id = raw.id;
  return {
    id,
    title: raw.title,
    authors: raw.authors ?? [],
    description: raw.description ?? '',
    coverUrl: raw.coverUrl ?? '',
    likesCount: raw.likesCount ?? 0,
    isLikedByUser: raw.isLikedByUser ?? false,
    readingStatus: raw.readingStatus ?? null,
    publishedYear: raw.publishedYear ?? 0,
    isbn: raw.isbn ?? '',
    pages: raw.pages ?? 0,
    genre: raw.genre ?? '',
    readUrl: raw.readUrl ?? `https://openlibrary.org/works/${id}`,
  };
}

export function mapPaginatedBooks(
  response: ApiPaginatedBooks,
): PaginatedResponse<Book> {
  return {
    data: response.data.map(mapBook),
    total: response.total,
    page: response.page,
    pageSize: response.pageSize,
    totalPages: response.totalPages,
    facets: response.facets,
  };
}

export function mapComment(raw: ApiComment): Comment {
  return {
    id: raw.id,
    bookId: raw.bookId,
    userId: raw.userId,
    username: raw.username,
    avatarUrl: raw.avatarUrl ?? null,
    content: raw.content,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export function mapPaginatedComments(
  response: PaginatedResponse<ApiComment>,
): PaginatedResponse<Comment> {
  return {
    ...response,
    data: response.data.map(mapComment),
  };
}
