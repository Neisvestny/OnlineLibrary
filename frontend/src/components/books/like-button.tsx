import { Heart } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useLikeBook, useUnlikeBook } from '@/hooks/use-books';
import { AuthLoginPrompt } from '@/components/shared/auth-login-prompt';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LikeButtonProps {
  bookId: string;
  isLiked: boolean;
  likesCount: number;
  className?: string;
}

export function LikeButton({ bookId, isLiked, likesCount, className }: LikeButtonProps) {
  const { isAuthenticated } = useAuth();
  const likeMutation = useLikeBook();
  const unlikeMutation = useUnlikeBook();
  const isPending = likeMutation.isPending || unlikeMutation.isPending;

  if (!isAuthenticated) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Heart className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">{likesCount}</span>
        <AuthLoginPrompt />
      </div>
    );
  }

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isPending) return;

    if (isLiked) {
      await unlikeMutation.mutateAsync(bookId);
    } else {
      await likeMutation.mutateAsync(bookId);
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleClick}
      disabled={isPending}
      className={cn('gap-1.5', isLiked && 'text-destructive hover:text-destructive/80', className)}
      aria-label={isLiked ? 'Unlike book' : 'Like book'}
    >
      <Heart className={cn('h-4 w-4', isLiked && 'fill-current')} />
      <span>{likesCount}</span>
    </Button>
  );
}
