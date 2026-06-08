import { useParams } from 'react-router-dom';
import { MessageSquare, BookOpen } from 'lucide-react';
import { BookInfo } from '@/components/books/book-info';
import { CommentForm } from '@/components/comments/comment-form';
import { CommentList } from '@/components/comments/comment-list';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingSkeleton } from '@/components/shared/loading-skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useBook } from '@/hooks/use-books';

export function BookDetailPage() {
  const { bookId = '' } = useParams<{ bookId: string }>();
  const { data: book, isLoading, isError, error, refetch } = useBook(bookId);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl">
        <LoadingSkeleton count={1} viewMode="grid" />
      </div>
    );
  }

  if (isError || !book) {
    return (
      <div className="mx-auto max-w-4xl">
        <ErrorState
          error={error instanceof Error ? error.message : 'Failed to load book'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <BookInfo book={book} />

      <Tabs defaultValue="about" className="w-full">
        <TabsList>
          <TabsTrigger value="about" className="gap-2">
            <BookOpen className="h-4 w-4" />
            About
          </TabsTrigger>
          <TabsTrigger value="comments" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            Comments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="about" className="mt-6">
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <p className="whitespace-pre-wrap text-foreground leading-relaxed">
              {book.description}
            </p>
          </div>
        </TabsContent>

        <TabsContent value="comments" className="mt-6 space-y-6">
          <CommentForm bookId={book.id} />
          <CommentList bookId={book.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
