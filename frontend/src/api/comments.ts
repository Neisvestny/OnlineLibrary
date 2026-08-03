import { apiClient } from '@/lib/axios';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  mapComment,
  mapPaginatedComments,
  type ApiComment,
} from '@/lib/api-mappers';
import type {
  Comment,
  CommentsParams,
  CreateCommentRequest,
  PaginatedResponse,
  UpdateCommentRequest,
} from '@/types';

export async function getComments(
  params: CommentsParams,
): Promise<PaginatedResponse<Comment>> {
  const { bookId, page = 1, pageSize = 5 } = params;

  try {
    const { data } = await apiClient.get<PaginatedResponse<ApiComment>>(
      `/books/${encodeURIComponent(bookId)}/comments`,
      { params: { page, pageSize } },
    );
    return mapPaginatedComments(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function createComment(
  request: CreateCommentRequest,
): Promise<Comment> {
  const { bookId, content } = request;

  if (!content || content.trim().length === 0) {
    throw new Error('Comment content cannot be empty');
  }

  if (content.length > 1000) {
    throw new Error('Comment must be less than 1000 characters');
  }

  try {
    const { data } = await apiClient.post<ApiComment>(
      `/books/${encodeURIComponent(bookId)}/comments`,
      { content: content.trim() },
    );
    return mapComment(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function updateComment(
  request: UpdateCommentRequest,
): Promise<Comment> {
  const { commentId, content } = request;

  if (!content || content.trim().length === 0) {
    throw new Error('Comment content cannot be empty');
  }

  if (content.length > 1000) {
    throw new Error('Comment must be less than 1000 characters');
  }

  try {
    const { data } = await apiClient.patch<ApiComment>(
      `/comments/${commentId}`,
      {
        content: content.trim(),
      },
    );
    return mapComment(data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function deleteComment(commentId: string): Promise<void> {
  try {
    await apiClient.delete(`/comments/${commentId}`);
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}
