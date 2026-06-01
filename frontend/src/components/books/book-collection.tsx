import { BookGrid } from './book-grid';
import { BookListItem } from './book-list-item';
import { LoadingSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import type { Book } from '@/types';
import type { BookViewMode } from '@/store/ui-store';

interface BookCollectionProps {
  books: Book[];
  viewMode: BookViewMode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
}

export function BookCollection({
  books,
  viewMode,
  isLoading = false,
  isEmpty = false,
  emptyMessage = 'No books found',
  onRetry,
}: BookCollectionProps) {
  if (isLoading) {
    return <LoadingSkeleton viewMode={viewMode} />;
  }

  if (isEmpty) {
    return (
      <EmptyState
        title="No books found"
        message={emptyMessage}
        actionLabel={onRetry ? 'Try again' : undefined}
        onAction={onRetry}
      />
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="space-y-3">
        {books.map((book) => (
          <BookListItem key={book.id} book={book} />
        ))}
      </div>
    );
  }

  return <BookGrid books={books} />;
}
