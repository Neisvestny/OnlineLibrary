import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createComment, deleteComment, getComments, updateComment } from '@/api';
import type { CreateCommentRequest, UpdateCommentRequest } from '@/types';

const COMMENTS_QUERY_KEY = 'comments';

export function useComments(bookId: string, page = 1, pageSize = 5) {
  return useQuery({
    queryKey: [COMMENTS_QUERY_KEY, bookId, page, pageSize],
    queryFn: () => getComments({ bookId, page, pageSize }),
    enabled: !!bookId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateCommentRequest) => createComment(request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [COMMENTS_QUERY_KEY, variables.bookId] });
    },
  });
}

export function useUpdateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCommentRequest) => updateComment(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [COMMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['user-comments'] });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [COMMENTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['user-comments'] });
    },
  });
}
