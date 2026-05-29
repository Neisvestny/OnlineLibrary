import { Link } from 'react-router-dom';
import { BookOpen, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { paths } from '@/routes/paths';

export function NotFoundPage(): JSX.Element {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <BookOpen className="mb-4 h-16 w-16 text-muted-foreground/50" />
      <h1 className="mb-2 text-4xl font-bold text-foreground">404</h1>
      <p className="mb-6 max-w-md text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button asChild>
        <Link to={paths.home}>
          <Home className="mr-2 h-4 w-4" />
          Back to catalog
        </Link>
      </Button>
    </div>
  );
}
