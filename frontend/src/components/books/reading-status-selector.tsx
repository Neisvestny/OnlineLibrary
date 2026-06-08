import { BookMarked, Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useUpdateReadingStatus } from '@/hooks/use-books';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { READING_STATUS_LABELS, type ReadingStatus } from '@/types';
import { cn } from '@/lib/utils';

const STATUSES: ReadingStatus[] = ['want_to_read', 'reading_now', 'finished'];

interface ReadingStatusSelectorProps {
  bookId: string;
  currentStatus: ReadingStatus | null;
  variant?: 'default' | 'overlay';
  className?: string;
}

export function ReadingStatusSelector({
  bookId,
  currentStatus,
  variant = 'default',
  className,
}: ReadingStatusSelectorProps) {
  const { isAuthenticated } = useAuth();
  const mutation = useUpdateReadingStatus();

  if (!isAuthenticated) {
    return null;
  }

  const handleSelect = async (status: ReadingStatus | null) => {
    await mutation.mutateAsync({ bookId, status });
  };

  const label = currentStatus ? READING_STATUS_LABELS[currentStatus] : 'Add to list';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant={variant === 'overlay' ? 'secondary' : 'outline'}
          size="sm"
          className={cn(
            'gap-1.5',
            variant === 'overlay' && 'bg-background/90 shadow-sm backdrop-blur-sm',
            className,
          )}
          disabled={mutation.isPending}
          onClick={(e) => e.stopPropagation()}
        >
          {mutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <BookMarked className="h-4 w-4" />
          )}
          <span className="max-w-[120px] truncate">{label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        {STATUSES.map((status) => (
          <DropdownMenuItem
            key={status}
            onClick={() => handleSelect(status)}
            className="flex items-center justify-between"
          >
            {READING_STATUS_LABELS[status]}
            {currentStatus === status && <Check className="h-4 w-4" />}
          </DropdownMenuItem>
        ))}
        {currentStatus && (
          <DropdownMenuItem
            onClick={() => handleSelect(null)}
            className="text-destructive focus:text-destructive"
          >
            Remove from list
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
