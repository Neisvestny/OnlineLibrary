import type { Book, Comment, PaginatedResponse, User } from '@/types';

export interface ApiUser {
  id: string;
  username: string;
  email: string;
  createdAt?: string;
  avatarUrl?: string | null;
}

export interface ApiBook extends Partial<Book> {
  id: string;
  title: string;
  authors: string[];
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

export function mapPaginatedBooks<T extends ApiBook>(
  response: PaginatedResponse<T>,
): PaginatedResponse<Book> {
  return {
    ...response,
    data: response.data.map(mapBook),
  };
}

export function mapComment(raw: Comment): Comment {
  return {
    ...raw,
    avatarUrl: raw.avatarUrl ?? null,
  };
}

export function mapPaginatedComments(
  response: PaginatedResponse<Comment>,
): PaginatedResponse<Comment> {
  return {
    ...response,
    data: response.data.map(mapComment),
  };
}
