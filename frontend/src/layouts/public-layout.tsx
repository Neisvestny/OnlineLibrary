import { useLocation } from 'react-router-dom';
import { AppShellLayout } from '@/layouts/app-shell-layout';
import { getPublicPageTitle } from '@/lib/page-titles';

export function PublicLayout(): JSX.Element {
  const location = useLocation();
  const pageTitle = getPublicPageTitle(location.pathname);

  return <AppShellLayout title={pageTitle} />;
}
