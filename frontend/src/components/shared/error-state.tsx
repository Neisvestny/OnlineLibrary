import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  error?: string;
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
      <AlertCircle className="mx-auto mb-3 h-8 w-8 text-destructive" />
      <h3 className="mb-2 text-lg font-semibold text-destructive">Something went wrong</h3>
      <p className="mb-4 text-sm text-muted-foreground">
        {error || 'An unexpected error occurred.'}
      </p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
