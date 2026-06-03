import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, ExternalLink, AlertCircle } from 'lucide-react';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Pagination } from '@/components/shared/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { useUserComments } from '@/hooks/use-user';
import { useUpdateComment, useDeleteComment } from '@/hooks/use-comments';
import { useUrlState } from '@/hooks/use-url-state';
import { formatRelativeTime } from '@/lib/utils';
import type { Comment } from '@/types/index';
import { ErrorState } from '@/components/shared/error-state';
import { paths } from '@/routes/paths';

interface EditingCommentState {
  commentId: string;
  content: string;
}

function CommentListItem({
  comment,
  isOwn,
  onEdit,
  onDelete,
}: {
  comment: Comment;
  isOwn: boolean;
  onEdit?: (commentId: string, content: string) => void;
  onDelete?: (commentId: string) => void;
}) {
  const navigate = useNavigate();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const updateCommentMutation = useUpdateComment();
  const deleteCommentMutation = useDeleteComment();

  const isUpdating = updateCommentMutation.isPending;
  const isDeleting = deleteCommentMutation.isPending;

  const handleSaveEdit = async () => {
    if (!editContent.trim()) {
      setEditContent(comment.content);
      setIsEditMode(false);
      return;
    }

    try {
      await updateCommentMutation.mutateAsync({
        commentId: comment.id,
        content: editContent,
      });
      setIsEditMode(false);
      onEdit?.(comment.id, editContent);
    } catch {
      // Error handling is managed by the mutation
    }
  };

  const handleCancelEdit = () => {
    setEditContent(comment.content);
    setIsEditMode(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await deleteCommentMutation.mutateAsync(comment.id);
        onDelete?.(comment.id);
      } catch {
        // Error handling is managed by the mutation
      }
    }
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <UserAvatar
            username={comment.username}
            avatarUrl={comment.avatarUrl}
            className="h-10 w-10"
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-semibold text-sm text-foreground">
                {comment.username}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatRelativeTime(comment.createdAt)}
              </span>
              {comment.updatedAt && comment.updatedAt !== comment.createdAt && (
                <span className="text-xs text-muted-foreground italic">
                  (edited)
                </span>
              )}
            </div>

            {/* Book Link */}
            <button
              onClick={() => navigate(paths.bookDetail(comment.bookId))}
              className="text-sm font-medium text-primary hover:underline flex items-center gap-1 mb-3"
            >
              <span>View book details</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Comment Content or Edit Mode */}
        {isEditMode ? (
          <div className="space-y-3 mb-4">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              placeholder="Edit your comment..."
              disabled={isUpdating}
              className="text-sm"
              rows={4}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="default"
                onClick={handleSaveEdit}
                disabled={isUpdating || !editContent.trim()}
              >
                Save
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleCancelEdit}
                disabled={isUpdating}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-foreground whitespace-pre-wrap break-words mb-4">
              {comment.content}
            </p>

            {/* Action Buttons */}
            {isOwn && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsEditMode(true)}
                  disabled={isDeleting}
                  className="text-xs h-8"
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-xs h-8 text-destructive hover:text-destructive"
                >
                  Delete
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i} className="mb-4">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-start gap-4">
              <Skeleton className="h-10 w-10 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>
            <Skeleton className="h-20 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <Card className="border-dashed">
      <CardContent className="p-12">
        <div className="flex flex-col items-center justify-center text-center gap-4">
          <div className="bg-muted rounded-lg p-3">
            <MessageCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">No Comments Yet</h3>
            <p className="text-sm text-muted-foreground">
              You haven't posted any comments on books yet. Start exploring and sharing your thoughts!
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function CommentsPage() {
  const [currentPage, setCurrentPage] = useUrlState<number>('page', 1);
  const [editingComment, setEditingComment] = useState<EditingCommentState | null>(null);

  // Fetch user comments
  const { data, isLoading, isError, error, refetch } = useUserComments({
    page: currentPage,
    pageSize: 10,
  });

  const comments = data?.data || [];
  const totalPages = data?.totalPages || 1;
  const total = data?.total || 0;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCommentEdit = (commentId: string, content: string) => {
    setEditingComment({ commentId, content });
    setTimeout(() => setEditingComment(null), 3000);
  };

  const handleCommentDelete = () => {
    // Reset to page 1 if we're on the last comment
    if (comments.length === 1 && currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  if (isError) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <ErrorState
            error={error instanceof Error ? error.message : 'Failed to load comments'}
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-500/10 via-blue-500/5 to-background border-b border-border">
        <div className="container mx-auto max-w-4xl px-4 py-12 sm:py-16">
          <div className="flex items-center gap-3 mb-4">
            <MessageCircle className="w-8 h-8 text-primary" />
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground">
              Comment History
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl">
            {total} comment{total !== 1 ? 's' : ''} posted by you
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto max-w-4xl px-4 py-8">
        {/* Edit Success Message */}
        {editingComment && (
          <div className="mb-4 flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="text-sm font-medium">Comment updated successfully</span>
          </div>
        )}

        {/* Comments List */}
        {isLoading ? (
          <LoadingSkeleton />
        ) : comments.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="mb-8">
              {comments.map((comment) => (
                <CommentListItem
                  key={comment.id}
                  comment={comment}
                  isOwn={true}
                  onEdit={handleCommentEdit}
                  onDelete={handleCommentDelete}
                />
              ))}
            </div>

            {/* Pagination Section */}
            {totalPages > 1 && (
              <div className="flex justify-center py-8 border-t border-border">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  isLoading={isLoading}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
