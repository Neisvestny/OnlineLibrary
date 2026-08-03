import axios from 'axios';
import { StatusCodes } from 'http-status-codes';
import { apiClient } from '@/lib/axios';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  mapBook,
  mapPaginatedBooks,
  type ApiBook,
  type ApiPaginatedBooks,
} from '@/lib/api-mappers';
import type {
  Book,
  BooksSearchParams,
  PaginatedResponse,
  UpdateReadingStatusRequest,
} from '@/types';

function bookListQueryParams(params: BooksSearchParams) {
  const {
    q = '',
    page = 1,
    pageSize = 10,
    genre,
    yearFrom,
    yearTo,
    sort,
  } = params;

  return {
    q: q.trim() || undefined,
    page,
    pageSize,
    genre: genre && genre !== 'all' ? genre : undefined,
    yearFrom: yearFrom && yearFrom > 0 ? yearFrom : undefined,
    yearTo: yearTo && yearTo > 0 ? yearTo : undefined,
    sort,
  };
}

export async function searchBooks(
  params: BooksSearchParams,
): Promise<PaginatedResponse<Book>> {
  try {
    const { data } = await apiClient.get<ApiPaginatedBooks>('/books/search', {
      params: bookListQueryParams(params),
    });

    return mapPaginatedBooks(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getBookById(id: string): Promise<Book | null> {
  try {
    const { data } = await apiClient.get<ApiBook>(
      `/books/${encodeURIComponent(id)}`,
    );
    return mapBook(data);
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === StatusCodes.NOT_FOUND
    ) {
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
