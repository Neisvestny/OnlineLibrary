import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from '@/layouts/root-layout';
import { PublicLayout } from '@/layouts/public-layout';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { HomePage } from '@/pages/home/home-page';
import { LoginPage } from '@/pages/auth/login-page';
import { RegisterPage } from '@/pages/auth/register-page';
import { BookDetailPage } from '@/pages/books/book-detail-page';
import { NotFoundPage } from '@/pages/not-found/not-found-page';
import { ProtectedRoute } from '@/routes/protected-route';
import { LazyDashboardRoute } from '@/routes/lazy-dashboard-route';
import { ErrorFallback } from '@/components/shared/error-boundary';
import { paths } from '@/routes/paths';

const ProfilePage = lazy(() =>
  import('@/pages/dashboard/profile-page').then((module) => ({
    default: module.ProfilePage,
  })),
);

const LikesPage = lazy(() =>
  import('@/pages/dashboard/likes-page').then((module) => ({
    default: module.LikesPage,
  })),
);

const ReadingListPage = lazy(() =>
  import('@/pages/dashboard/reading-list-page').then((module) => ({
    default: module.ReadingListPage,
  })),
);

const CommentsPage = lazy(() =>
  import('@/pages/dashboard/comments-page').then((module) => ({
    default: module.CommentsPage,
  })),
);

const BookSearchPage = lazy(() =>
  import('@/pages/dashboard/book-search-page').then((module) => ({
    default: module.BookSearchPage,
  })),
);

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorFallback />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          {
            path: paths.home,
            element: <HomePage />,
            errorElement: <ErrorFallback />,
          },
          {
            path: paths.login,
            element: <LoginPage />,
            errorElement: <ErrorFallback />,
          },
          {
            path: paths.register,
            element: <RegisterPage />,
            errorElement: <ErrorFallback />,
          },
          {
            path: '/books/:bookId',
            element: <BookDetailPage />,
            errorElement: <ErrorFallback />,
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              {
                path: paths.dashboard,
                element: (
                  <LazyDashboardRoute>
                    <ProfilePage />
                  </LazyDashboardRoute>
                ),
                errorElement: <ErrorFallback />,
              },
              {
                path: '/dashboard/profile',
                element: <Navigate to={paths.dashboard} replace />,
              },
              {
                path: paths.dashboardLikes,
                element: (
                  <LazyDashboardRoute>
                    <LikesPage />
                  </LazyDashboardRoute>
                ),
                errorElement: <ErrorFallback />,
              },
              {
                path: paths.dashboardReadingList,
                element: (
                  <LazyDashboardRoute>
                    <ReadingListPage />
                  </LazyDashboardRoute>
                ),
                errorElement: <ErrorFallback />,
              },
              {
                path: paths.dashboardComments,
                element: (
                  <LazyDashboardRoute>
                    <CommentsPage />
                  </LazyDashboardRoute>
                ),
                errorElement: <ErrorFallback />,
              },
              {
                path: paths.dashboardSearch,
                element: (
                  <LazyDashboardRoute>
                    <BookSearchPage />
                  </LazyDashboardRoute>
                ),
                errorElement: <ErrorFallback />,
              },
            ],
          },
        ],
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
