import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';

export function AuthLoginPrompt() {
  return (
    <Link
      to={paths.login}
      className="text-xs text-primary hover:underline"
    >
      Login to like
    </Link>
  );
}
