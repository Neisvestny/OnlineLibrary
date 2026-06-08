import { paths } from '@/routes/paths';

export function getDashboardPageTitle(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  const lastSegment = segments[segments.length - 1];

  const titleMap: Record<string, string> = {
    profile: 'Profile',
    likes: 'My Likes',
    'reading-list': 'Reading List',
    comments: 'Comment History',
    search: 'Book Search',
    dashboard: 'Profile',
  };

  return titleMap[lastSegment] || 'Profile';
}

export function getPublicPageTitle(pathname: string): string {
  if (pathname === paths.home) {
    return 'Catalog';
  }
  if (pathname === paths.login) {
    return 'Sign in';
  }
  if (pathname === paths.register) {
    return 'Create account';
  }
  if (pathname.startsWith('/books/')) {
    return 'Book Details';
  }
  return 'Library';
}
