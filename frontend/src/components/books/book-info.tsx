import { BookOpen, Calendar, FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookCover } from './book-cover';
import { LikeButton } from './like-button';
import { ReadingStatusSelector } from './reading-status-selector';
import type { Book } from '@/types/index';
import { cn } from '@/lib/utils';

interface BookInfoProps {
  book: Book;
}

export function BookInfo({ book }: BookInfoProps) {
  return (
    <Card className="w-full border-card bg-card text-card-foreground">
      <CardContent className="p-0">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-6">
          {/* Cover Image */}
          <div className="relative mx-auto w-full max-w-xs lg:mx-0">
            <BookCover
              src={book.coverUrl}
              title={book.title}
              className={cn(
                'aspect-[2/3] w-full',
                'rounded-lg shadow-lg border border-border',
              )}
            />
            <div className="absolute top-3 right-3 z-10">
              <ReadingStatusSelector
                bookId={book.id}
                currentStatus={book.readingStatus}
                variant="overlay"
              />
            </div>
          </div>

          {/* Book Details */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {book.title}
              </h1>
              <p className="text-lg text-muted-foreground mb-4">
                by {book.authors.join(', ')}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="secondary" className="text-sm">
                  {book.genre}
                </Badge>
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">
              {book.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-start gap-3">
                <Calendar size={18} className="text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">
                    Published
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    {book.publishedYear}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText size={18} className="text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">
                    Pages
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    {book.pages}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <BookOpen size={18} className="text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">
                    ISBN
                  </p>
                  <p className="text-sm font-medium text-foreground font-mono">
                    {book.isbn}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-4 border-t border-border">
              <LikeButton
                bookId={book.id}
                isLiked={book.isLikedByUser}
                likesCount={book.likesCount}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
