import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  searchBooks,
  getBookById,
  likeBook,
  unlikeBook,
  updateReadingStatus,
} from '@/api';
import type {
  Book,
  BooksSearchParams,
  PaginatedResponse,
  UpdateReadingStatusRequest,
} from '@/types/index';
import { useDebounce } from './use-debounce';

const BOOKS_QUERY_KEY = 'books';
const BOOK_DETAIL_KEY = 'book-detail';

/**
 * Hook to search books with debounced query parameter.
 * @param params - Search parameters (q, author, page, pageSize)
 * @returns Query result with books and metadata
 */
export function useSearchBooks(params: BooksSearchParams) {
  const debouncedQuery = useDebounce(params.q || '', 500);

  return useQuery({
    queryKey: [BOOKS_QUERY_KEY, { ...params, q: debouncedQuery }],
    queryFn: () => searchBooks({ ...params, q: debouncedQuery }),
  });
}

/**
 * Hook to fetch a single book by ID.
 * @param id - Book ID
 * @returns Query result with book data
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
 * @returns Mutation function and state
 */
export function useLikeBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => likeBook(bookId),
    onMutate: async (bookId: string) => {
      // Cancel outgoing refetches to prevent overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: [BOOK_DETAIL_KEY, bookId] });

      // Get previous data
      const previousBook = queryClient.getQueryData<Book>([BOOK_DETAIL_KEY, bookId]);

      // Optimistically update the book detail
      if (previousBook) {
        queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], {
          ...previousBook,
          isLikedByUser: true,
          likesCount: previousBook.likesCount + 1,
        });
      }

      // Update books list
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
    onError: (error, bookId, context) => {
      // Rollback on error
      if (context?.previousBook) {
        queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], context.previousBook);
      }
    },
    onSuccess: (data, bookId) => {
      queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], data);
    },
  });
}

/**
 * Hook to unlike a book with optimistic update.
 * @returns Mutation function and state
 */
export function useUnlikeBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: string) => unlikeBook(bookId),
    onMutate: async (bookId: string) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: [BOOK_DETAIL_KEY, bookId] });

      // Get previous data
      const previousBook = queryClient.getQueryData<Book>([BOOK_DETAIL_KEY, bookId]);

      // Optimistically update the book detail
      if (previousBook) {
        queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], {
          ...previousBook,
          isLikedByUser: false,
          likesCount: previousBook.likesCount - 1,
        });
      }

      // Update books list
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
    onError: (error, bookId, context) => {
      // Rollback on error
      if (context?.previousBook) {
        queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], context.previousBook);
      }
    },
    onSuccess: (data, bookId) => {
      queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], data);
    },
  });
}

/**
 * Hook to update reading status with optimistic update.
 * @returns Mutation function and state
 */
export function useUpdateReadingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateReadingStatusRequest) => updateReadingStatus(request),
    onMutate: async (request: UpdateReadingStatusRequest) => {
      const { bookId } = request;

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: [BOOK_DETAIL_KEY, bookId] });

      // Get previous data
      const previousBook = queryClient.getQueryData<Book>([BOOK_DETAIL_KEY, bookId]);

      // Optimistically update
      if (previousBook) {
        queryClient.setQueryData([BOOK_DETAIL_KEY, bookId], {
          ...previousBook,
          readingStatus: request.status,
        });
      }

      // Update books list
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
    onError: (error, request, context) => {
      // Rollback on error
      if (context?.previousBook) {
        queryClient.setQueryData([BOOK_DETAIL_KEY, request.bookId], context.previousBook);
      }
    },
    onSuccess: (data, request) => {
      queryClient.setQueryData([BOOK_DETAIL_KEY, request.bookId], data);
    },
  });
}
