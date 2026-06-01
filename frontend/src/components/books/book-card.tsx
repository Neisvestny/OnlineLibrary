import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';
import { Badge } from '@/components/ui/badge';
import { BookCover } from './book-cover';
import { LikeButton } from './like-button';
import { ReadingStatusSelector } from './reading-status-selector';
import type { Book } from '@/types';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const bookPath = paths.bookDetail(book.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md">
      <Link to={bookPath} className="relative block">
        <BookCover
          src={book.coverUrl}
          title={book.title}
          className="aspect-[2/3] w-full transition-transform group-hover:scale-[1.02]"
        />
        <div
          className="absolute right-2 top-2 z-10"
          onClick={(e) => e.preventDefault()}
        >
          <ReadingStatusSelector
            bookId={book.id}
            currentStatus={book.readingStatus}
            variant="overlay"
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link to={bookPath} className="hover:underline">
          <h3 className="line-clamp-2 font-semibold text-foreground">{book.title}</h3>
        </Link>
        <p className="line-clamp-1 text-sm text-muted-foreground">
          {book.authors.join(', ')}
        </p>
        <div className="flex items-center justify-between gap-2 pt-1">
          <Badge variant="secondary" className="text-xs">
            {book.genre}
          </Badge>
          <div onClick={(e) => e.preventDefault()}>
            <LikeButton
              bookId={book.id}
              isLiked={book.isLikedByUser}
              likesCount={book.likesCount}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
