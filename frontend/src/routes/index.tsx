import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/layouts/root-layout';
import { PublicLayout } from '@/layouts/public-layout';
import { HomePage } from '@/pages/home/home-page';
import { LoginPage } from '@/pages/auth/login-page';
import { RegisterPage } from '@/pages/auth/register-page';
import { BookDetailPage } from '@/pages/books/book-detail-page';
import { NotFoundPage } from '@/pages/not-found/not-found-page';
import { ProtectedRoute } from '@/routes/protected-route';
import { ErrorFallback } from '@/components/shared/error-boundary';
import { paths } from '@/routes/paths';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorFallback />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: paths.home, element: <HomePage /> },
          { path: paths.login, element: <LoginPage /> },
          { path: paths.register, element: <RegisterPage /> },
          { path: '/books/:bookId', element: <BookDetailPage /> },
        ],
      },
      { element: <ProtectedRoute />, children: [] },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);