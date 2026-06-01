import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';
import { Badge } from '@/components/ui/badge';
import { BookCover } from './book-cover';
import { LikeButton } from './like-button';
import { ReadingStatusSelector } from './reading-status-selector';
import type { Book } from '@/types';
import { cn } from '@/lib/utils';

interface BookListItemProps {
  book: Book;
}

export function BookListItem({ book }: BookListItemProps) {
  const bookPath = paths.bookDetail(book.id);

  return (
    <article
      className={cn(
        'flex gap-4 rounded-lg border border-border bg-card p-3',
        'transition-colors hover:bg-muted/40',
      )}
    >
      <Link to={bookPath} className="shrink-0">
        <BookCover
          src={book.coverUrl}
          title={book.title}
          className="h-28 w-20 rounded object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Link to={bookPath} className="hover:underline">
          <h3 className="line-clamp-2 font-semibold text-foreground">{book.title}</h3>
        </Link>
        <p className="line-clamp-1 text-sm text-muted-foreground">
          {book.authors.join(', ')}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {book.genre}
          </Badge>
          <span className="text-xs text-muted-foreground">{book.publishedYear}</span>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <LikeButton
            bookId={book.id}
            isLiked={book.isLikedByUser}
            likesCount={book.likesCount}
          />
          <ReadingStatusSelector
            bookId={book.id}
            currentStatus={book.readingStatus}
          />
        </div>
      </div>
    </article>
  );
}
