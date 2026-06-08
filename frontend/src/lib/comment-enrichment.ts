import type { Comment } from '@/types';

export function enrichComment(comment: Comment): Comment {
  return {
    ...comment,
    avatarUrl: comment.avatarUrl ?? null,
  };
}

export function enrichComments(comments: Comment[]): Comment[] {
  return comments.map(enrichComment);
}
