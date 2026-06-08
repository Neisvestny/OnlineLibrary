import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';
import { paths } from '@/routes/paths';

export function ProtectedRoute(): JSX.Element {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={paths.login} state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
