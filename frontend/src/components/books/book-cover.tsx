import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BookCoverProps {
  src: string;
  title: string;
  className?: string;
}

export function BookCover({ src, title, className }: BookCoverProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-muted text-muted-foreground',
          className,
        )}
        aria-label={`Cover for ${title}`}
      >
        <BookOpen className="h-12 w-12 opacity-50" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Cover of ${title}`}
      className={cn('object-cover', className)}
      onError={() => setHasError(true)}
      loading="lazy"
    />
  );
}
