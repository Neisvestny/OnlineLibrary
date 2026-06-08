import axios from 'axios';
import { apiClient } from '@/lib/axios';
import { getApiErrorMessage } from '@/lib/api-error';
import { mapBook, mapPaginatedBooks, type ApiBook } from '@/lib/api-mappers';
import type {
  Book,
  BooksSearchParams,
  PaginatedResponse,
  UpdateReadingStatusRequest,
} from '@/types';

export async function searchBooks(params: BooksSearchParams): Promise<PaginatedResponse<Book>> {
  const { q = '', page = 1, pageSize = 10 } = params;

  try {
    const { data } = await apiClient.get<PaginatedResponse<ApiBook>>('/books/search', {
      params: {
        q: q.trim() || undefined,
        page,
        pageSize,
      },
    });

    return mapPaginatedBooks(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getBookById(id: string): Promise<Book | null> {
  try {
    const { data } = await apiClient.get<ApiBook>(`/books/${encodeURIComponent(id)}`);
    return mapBook(data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw new Error(getApiErrorMessage(error));
  }
}

export async function likeBook(bookId: string): Promise<Book> {
  try {
    const { data } = await apiClient.post<ApiBook>(
      `/books/${encodeURIComponent(bookId)}/like`,
    );
    return mapBook(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function unlikeBook(bookId: string): Promise<Book> {
  try {
    const { data } = await apiClient.delete<ApiBook>(
      `/books/${encodeURIComponent(bookId)}/like`,
    );
    return mapBook(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function updateReadingStatus(
  request: UpdateReadingStatusRequest,
): Promise<Book> {
  try {
    const { data } = await apiClient.put<ApiBook>(
      `/books/${encodeURIComponent(request.bookId)}/reading-status`,
      { status: request.status },
    );
    return mapBook(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}
