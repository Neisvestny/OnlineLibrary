import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  searchBooks,
  getBookById,
  likeBook,
  unlikeBook,
  updateReadingStatus,
} from '@/api';
import {
  BOOK_DETAIL_KEY,
  BOOKS_QUERY_KEY,
  LIKED_BOOKS_KEY,
  READING_LIST_KEY,
  USER_COLLECTIONS_KEY,
} from '@/lib/query-keys';
import type {
  Book,
  BooksSearchParams,
  PaginatedResponse,
  UpdateReadingStatusRequest,
} from '@/types/index';

function invalidateUserBookCollections(
  queryClient: ReturnType<typeof useQueryClient>,
): void {
  void queryClient.invalidateQueries({ queryKey: [LIKED_BOOKS_KEY] });
  void queryClient.invalidateQueries({ queryKey: [READING_LIST_KEY] });
  void queryClient.invalidateQueries({ queryKey: [USER_COLLECTIONS_KEY] });
}

/**
 * Hook to search books. Debounce `q` in the calling page before passing params.
 */
export function useSearchBooks(params: BooksSearchParams) {
  return useQuery({
    queryKey: [BOOKS_QUERY_KEY, params],
    queryFn: () => searchBooks(params),
  });
}

/**
 * Hook to fetch a single book by ID.
 */
export function useBook(id: string) {
  return useQuery({
    queryKey: [BOOK_DETAIL_KEY, id],
    queryFn: () => getBookById(id),
    enabled: !!id,
  });
}

/**
 * Hook to like a book with optimistic update.
 */
export function useLikeBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => likeBook(bookId),
    onMutate: async (bookId: string) => {
      await queryClient.cancelQueries({ queryKey: [BOOK_DETAIL_KEY, bookId] });

      const previousBook = queryClient.getQueryData<Book>([
        BOOK_DETAIL_KEY,
        bookId,
      ]);

      if (previousBook) {
        queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], {
          ...previousBook,
          isLikedByUser: true,
          likesCount: previousBook.likesCount + 1,
        });
      }

      queryClient.setQueriesData<PaginatedResponse<Book>>(
        { queryKey: [BOOKS_QUERY_KEY], exact: false },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((book) =>
              book.id === bookId
                ? {
                    ...book,
                    isLikedByUser: true,
                    likesCount: book.likesCount + 1,
                  }
                : book,
            ),
          };
        },
      );

      return { previousBook };
    },
    onError: (_error, bookId, context) => {
      if (context?.previousBook) {
        queryClient.setQueryData(
          [BOOK_DETAIL_KEY, bookId],
          context.previousBook,
        );
      }
    },
    onSuccess: (data, bookId) => {
      queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], data);
      invalidateUserBookCollections(queryClient);
    },
  });
}

/**
 * Hook to unlike a book with optimistic update.
 */
export function useUnlikeBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => unlikeBook(bookId),
    onMutate: async (bookId: string) => {
      await queryClient.cancelQueries({ queryKey: [BOOK_DETAIL_KEY, bookId] });

      const previousBook = queryClient.getQueryData<Book>([
        BOOK_DETAIL_KEY,
        bookId,
      ]);

      if (previousBook) {
        queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], {
          ...previousBook,
          isLikedByUser: false,
          likesCount: previousBook.likesCount - 1,
        });
      }

      queryClient.setQueriesData<PaginatedResponse<Book>>(
        { queryKey: [BOOKS_QUERY_KEY], exact: false },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((book) =>
              book.id === bookId
                ? {
                    ...book,
                    isLikedByUser: false,
                    likesCount: book.likesCount - 1,
                  }
                : book,
            ),
          };
        },
      );

      return { previousBook };
    },
    onError: (_error, bookId, context) => {
      if (context?.previousBook) {
        queryClient.setQueryData(
          [BOOK_DETAIL_KEY, bookId],
          context.previousBook,
        );
      }
    },
    onSuccess: (data, bookId) => {
      queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], data);
      invalidateUserBookCollections(queryClient);
    },
  });
}

/**
 * Hook to update reading status with optimistic update.
 */
export function useUpdateReadingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateReadingStatusRequest) =>
      updateReadingStatus(request),
    onMutate: async (request: UpdateReadingStatusRequest) => {
      const { bookId } = request;

      await queryClient.cancelQueries({ queryKey: [BOOK_DETAIL_KEY, bookId] });

      const previousBook = queryClient.getQueryData<Book>([
        BOOK_DETAIL_KEY,
        bookId,
      ]);

      if (previousBook) {
        queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], {
          ...previousBook,
          readingStatus: request.status,
        });
      }

      queryClient.setQueriesData<PaginatedResponse<Book>>(
        { queryKey: [BOOKS_QUERY_KEY], exact: false },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((book) =>
              book.id === bookId
                ? {
                    ...book,
                    readingStatus: request.status,
                  }
                : book,
            ),
          };
        },
      );

      return { previousBook };
    },
    onError: (_error, request, context) => {
      if (context?.previousBook) {
        queryClient.setQueryData(
          [BOOK_DETAIL_KEY, request.bookId],
          context.previousBook,
        );
      }
    },
    onSuccess: (data, request) => {
      queryClient.setQueryData([BOOK_DETAIL_KEY, request.bookId], data);
      invalidateUserBookCollections(queryClient);
    },
  });
}
