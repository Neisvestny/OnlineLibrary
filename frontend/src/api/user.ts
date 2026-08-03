import { apiClient } from '@/lib/axios';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  mapPaginatedBooks,
  mapPaginatedComments,
  mapUser,
  type ApiComment,
  type ApiPaginatedBooks,
  type ApiUser,
} from '@/lib/api-mappers';
import type {
  Book,
  BookListFilters,
  Comment,
  LikedBooksParams,
  PaginatedResponse,
  ReadingListParams,
  UpdateAvatarRequest,
  UpdatePasswordRequest,
  UpdateUsernameRequest,
  User,
  UserCollectionSearchParams,
} from '@/types';

function bookListParams(filters: BookListFilters & { q?: string; page?: number; pageSize?: number }) {
  const { page = 1, pageSize = 10, q = '', genre, yearFrom, yearTo, sort } = filters;

  return {
    page,
    pageSize,
    q: q.trim() || undefined,
    genre: genre && genre !== 'all' ? genre : undefined,
    yearFrom: yearFrom && yearFrom > 0 ? yearFrom : undefined,
    yearTo: yearTo && yearTo > 0 ? yearTo : undefined,
    sort,
  };
}

export async function getProfile(): Promise<User> {
  try {
    const { data } = await apiClient.get<ApiUser>('/users/me');
    return mapUser(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function updateUsername(request: UpdateUsernameRequest): Promise<User> {
  const { username } = request;

  if (!username || username.trim().length === 0) {
    throw new Error('Username cannot be empty');
  }

  if (username.length < 3) {
    throw new Error('Username must be at least 3 characters');
  }

  if (username.length > 32) {
    throw new Error('Username must be at most 32 characters');
  }

  try {
    const { data } = await apiClient.patch<ApiUser>('/users/me/username', {
      username: username.trim(),
    });
    return mapUser(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function updateAvatar(request: UpdateAvatarRequest): Promise<User> {
  try {
    const { data } = await apiClient.patch<ApiUser>('/users/me/avatar', {
      avatarUrl: request.avatarUrl,
    });
    return mapUser(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function updatePassword(request: UpdatePasswordRequest): Promise<void> {
  const { currentPassword, newPassword } = request;

  if (!currentPassword || !newPassword) {
    throw new Error('All fields are required');
  }

  if (newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters');
  }

  if (currentPassword === newPassword) {
    throw new Error('New password must be different from current password');
  }

  try {
    await apiClient.patch<{ success: boolean }>('/users/me/password', {
      currentPassword,
      newPassword,
    });
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getLikedBooks(
  params: LikedBooksParams,
): Promise<PaginatedResponse<Book>> {
  try {
    const { data } = await apiClient.get<ApiPaginatedBooks>('/users/me/likes', {
      params: bookListParams(params),
    });
    return mapPaginatedBooks(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getReadingList(
  params: ReadingListParams,
): Promise<PaginatedResponse<Book>> {
  const { status, ...filters } = params;

  try {
    const { data } = await apiClient.get<ApiPaginatedBooks>(
      '/users/me/reading-list',
      {
        params: {
          ...bookListParams(filters),
          status,
        },
      },
    );
    return mapPaginatedBooks(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getUserCollections(
  params: UserCollectionSearchParams,
): Promise<PaginatedResponse<Book>> {
  const { collection, ...filters } = params;

  try {
    const { data } = await apiClient.get<ApiPaginatedBooks>(
      '/users/me/collections',
      {
        params: {
          ...bookListParams(filters),
          collection,
        },
      },
    );
    return mapPaginatedBooks(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getUserComments(params: {
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResponse<Comment>> {
  const { page = 1, pageSize = 10 } = params;

  try {
    const { data } = await apiClient.get<PaginatedResponse<ApiComment>>(
      '/users/me/comments',
      { params: { page, pageSize } },
    );
    return mapPaginatedComments(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}
