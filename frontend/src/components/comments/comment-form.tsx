import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { useCreateComment } from '@/hooks/use-comments';
import { paths } from '@/routes/paths';
import { Link } from 'react-router-dom';

interface CommentFormProps {
  bookId: string;
}

export function CommentForm({ bookId }: CommentFormProps) {
  const { isAuthenticated } = useAuth();
  const createMutation = useCreateComment();
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <div className="rounded-lg border border-dashed border-border p-6 text-center">
        <p className="text-sm text-muted-foreground">
          <Link to={paths.login} className="font-medium text-primary hover:underline">
            Sign in
          </Link>{' '}
          to leave a comment.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!content.trim()) {
      setError('Comment cannot be empty');
      return;
    }

    try {
      await createMutation.mutateAsync({ bookId, content: content.trim() });
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post comment');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share your thoughts about this book..."
        rows={4}
        disabled={createMutation.isPending}
        maxLength={1000}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{content.length}/1000</span>
        <Button type="submit" disabled={createMutation.isPending || !content.trim()}>
          {createMutation.isPending ? 'Posting...' : 'Post comment'}
        </Button>
      </div>
    </form>
  );
}
