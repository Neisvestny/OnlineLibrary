import { useState } from 'react';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useUpdateComment, useDeleteComment } from '@/hooks/use-comments';
import { formatRelativeTime } from '@/lib/utils';
import type { Comment } from '@/types';

interface CommentItemProps {
  comment: Comment;
  isOwn?: boolean;
}

export function CommentItem({ comment, isOwn = false }: CommentItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const updateMutation = useUpdateComment();
  const deleteMutation = useDeleteComment();

  const handleSave = async () => {
    if (!editContent.trim()) return;
    await updateMutation.mutateAsync({
      commentId: comment.id,
      content: editContent.trim(),
    });
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Delete this comment?')) {
      await deleteMutation.mutateAsync(comment.id);
    }
  };

  return (
    <div className="flex gap-4 border-b border-border py-4 last:border-0">
      <UserAvatar
        username={comment.username}
        avatarUrl={comment.avatarUrl}
        className="h-10 w-10 shrink-0"
      />

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{comment.username}</span>
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(comment.createdAt)}
          </span>
          {comment.updatedAt && comment.updatedAt !== comment.createdAt && (
            <span className="text-xs italic text-muted-foreground">(edited)</span>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-2">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={3}
              disabled={updateMutation.isPending}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} disabled={updateMutation.isPending}>
                Save
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditContent(comment.content);
                  setIsEditing(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="whitespace-pre-wrap break-words text-sm text-foreground">
              {comment.content}
            </p>
            {isOwn && (
              <div className="mt-2 flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 text-xs"
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 text-xs text-destructive hover:text-destructive"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                >
                  Delete
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
