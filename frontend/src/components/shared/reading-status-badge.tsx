import { Badge } from '@/components/ui/badge';
import { READING_STATUS_LABELS, type ReadingStatus } from '@/types';
import { cn } from '@/lib/utils';

interface ReadingStatusBadgeProps {
  status: ReadingStatus;
  className?: string;
}

const statusColors: Record<ReadingStatus, string> = {
  want_to_read: 'bg-primary/15 text-primary',
  reading_now: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  finished: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
};

export function ReadingStatusBadge({ status, className }: ReadingStatusBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn('border-0 font-medium', statusColors[status], className)}
    >
      {READING_STATUS_LABELS[status]}
    </Badge>
  );
}
