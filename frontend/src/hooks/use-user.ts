import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getProfile,
  updateUsername,
  updateAvatar,
  updatePassword,
  getLikedBooks,
  getReadingList,
  getUserCollections,
  getUserComments,
} from '@/api';
import { useAuthStore } from '@/store/auth-store';
import type {
  LikedBooksParams,
  ReadingListParams,
  UpdateAvatarRequest,
  UpdatePasswordRequest,
  UpdateUsernameRequest,
  User,
  UserCollectionSearchParams,
} from '@/types/index';

const PROFILE_QUERY_KEY = 'profile';
const LIKED_BOOKS_KEY = 'liked-books';
const READING_LIST_KEY = 'reading-list';
const USER_COLLECTIONS_KEY = 'user-collections';
const USER_COMMENTS_KEY = 'user-comments';
const COMMENTS_QUERY_KEY = 'comments';

function syncAuthUser(user: User): void {
  const { token, user: current } = useAuthStore.getState();
  if (token && current?.id === user.id) {
    useAuthStore.getState().updateUser(user);
  }
}

/**
 * Hook to fetch the current user's profile.
 */
export function useProfile(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [PROFILE_QUERY_KEY],
    enabled: options?.enabled ?? true,
    queryFn: async () => {
      const profile = await getProfile();
      syncAuthUser(profile);
      return profile;
    },
  });
}

/**
 * Hook to update the current user's username.
 */
export function useUpdateUsername() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateUsernameRequest) => updateUsername(request),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData([PROFILE_QUERY_KEY], updatedUser);
      syncAuthUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: [PROFILE_QUERY_KEY] });
    },
  });
}

/**
 * Hook to update the current user's avatar URL.
 */
export function useUpdateAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateAvatarRequest) => updateAvatar(request),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData([PROFILE_QUERY_KEY], updatedUser);
      syncAuthUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: [COMMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [USER_COMMENTS_KEY] });
    },
  });
}

/**
 * Hook to update the current user's password.
 */
export function useUpdatePassword() {
  return useMutation({
    mutationFn: (request: UpdatePasswordRequest) => updatePassword(request),
  });
}

export function useLikedBooks(params: LikedBooksParams) {
  return useQuery({
    queryKey: [LIKED_BOOKS_KEY, params],
    queryFn: () => getLikedBooks(params),
  });
}

export function useReadingList(params: ReadingListParams) {
  return useQuery({
    queryKey: [READING_LIST_KEY, params],
    queryFn: () => getReadingList(params),
  });
}

export function useUserCollections(params: UserCollectionSearchParams) {
  return useQuery({
    queryKey: [USER_COLLECTIONS_KEY, params],
    queryFn: () => getUserCollections(params),
  });
}

export function useUserComments(params: { page?: number; pageSize?: number }) {
  return useQuery({
    queryKey: [USER_COMMENTS_KEY, params],
    queryFn: () => getUserComments(params),
  });
}
