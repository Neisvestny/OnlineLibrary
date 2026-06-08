import { useLocation } from 'react-router-dom';
import { AppShellLayout } from '@/layouts/app-shell-layout';
import { getDashboardPageTitle } from '@/lib/page-titles';

export function DashboardLayout(): JSX.Element {
  const location = useLocation();
  const pageTitle = getDashboardPageTitle(location.pathname);

  return <AppShellLayout title={pageTitle} />;
}
