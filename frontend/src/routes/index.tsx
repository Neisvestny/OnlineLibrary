import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/layouts/root-layout';
import { PublicLayout } from '@/layouts/public-layout';
import { NotFoundPage } from '@/pages/not-found/not-found-page';
import { ErrorFallback } from '@/components/shared/error-boundary';
import { paths } from '@/routes/paths';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorFallback />,
    children: [
      {
        element: <PublicLayout />,
        children: [{ path: paths.home, element: <NotFoundPage /> }],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);