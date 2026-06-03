import { apiClient } from '@/lib/axios';
import { getApiErrorMessage } from '@/lib/api-error';
import { applyBookListPipeline } from '@/lib/book-filters';
import {
  mapPaginatedBooks,
  mapPaginatedComments,
  mapUser,
  type ApiBook,
  type ApiUser,
} from '@/lib/api-mappers';
import { useAuthStore } from '@/store/auth-store';
import type {
  Book,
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
    const updated = mapUser(data);
    useAuthStore.getState().updateUser(updated);
    return updated;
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
    await apiClient.patch('/users/me/password', {
      currentPassword,
      newPassword,
    });
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getLikedBooks(params: LikedBooksParams): Promise<PaginatedResponse<Book>> {
  const { page = 1, pageSize = 10, q = '' } = params;

  try {
    const { data } = await apiClient.get<PaginatedResponse<ApiBook>>('/users/me/likes', {
      params: { page, pageSize, q: q.trim() || undefined },
    });

    const mapped = mapPaginatedBooks(data);
    return {
      ...mapped,
      data: applyBookListPipeline(mapped.data, params),
    };
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getReadingList(
  params: ReadingListParams,
): Promise<PaginatedResponse<Book>> {
  const { page = 1, pageSize = 10, status, q = '' } = params;

  try {
    const { data } = await apiClient.get<PaginatedResponse<ApiBook>>(
      '/users/me/reading-list',
      {
        params: {
          page,
          pageSize,
          status,
          q: q.trim() || undefined,
        },
      },
    );

    const mapped = mapPaginatedBooks(data);
    return {
      ...mapped,
      data: applyBookListPipeline(mapped.data, params),
    };
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function getUserCollections(
  params: UserCollectionSearchParams,
): Promise<PaginatedResponse<Book>> {
  const { collection, page = 1, pageSize = 10, q = '' } = params;

  try {
    const { data } = await apiClient.get<PaginatedResponse<ApiBook>>(
      '/users/me/collections',
      {
        params: {
          collection,
          page,
          pageSize,
          q: q.trim() || undefined,
        },
      },
    );

    const mapped = mapPaginatedBooks(data);
    return {
      ...mapped,
      data: applyBookListPipeline(mapped.data, params),
    };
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
    const { data } = await apiClient.get<PaginatedResponse<Comment>>(
      '/users/me/comments',
      { params: { page, pageSize } },
    );
    return mapPaginatedComments(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}
