import { useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Pagination } from '@/components/shared/pagination';
import { CommentItem } from './comment-item';
import { ErrorState } from '@/components/shared/error-state';
import { useComments } from '@/hooks/use-comments';
import { useAuth } from '@/hooks/use-auth';

interface CommentListProps {
  bookId: string;
}

const COMMENTS_PAGE_SIZE = 5;

function CommentListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex gap-4 py-4">
          <Skeleton className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyComments() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="text-muted-foreground mb-4">
        <svg
          className="mx-auto h-12 w-12 text-muted-foreground/50"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
          />
        </svg>
      </div>
      <p className="text-sm text-muted-foreground">
        No comments yet. Be the first to share your thoughts!
      </p>
    </div>
  );
}

export function CommentList({ bookId }: CommentListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const { data, isLoading, isError, error, refetch, isFetching } = useComments(
    bookId,
    currentPage,
    COMMENTS_PAGE_SIZE,
  );
  const { user } = useAuth();

  const comments = data?.data ?? [];
  const totalCount = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (isLoading) {
    return <CommentListSkeleton />;
  }

  if (isError) {
    return (
      <ErrorState
        error={error instanceof Error ? error.message : 'Failed to load comments'}
        onRetry={() => refetch()}
      />
    );
  }

  if (comments.length === 0) {
    return <EmptyComments />;
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground">
        {totalCount} {totalCount === 1 ? 'comment' : 'comments'}
      </div>

      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          isOwn={user?.id === comment.userId}
        />
      ))}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          isLoading={isFetching}
        />
      )}
    </div>
  );
}
