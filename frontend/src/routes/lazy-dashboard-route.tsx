import { Suspense, type ReactNode } from 'react';
import { DashboardPageFallback } from '@/components/shared/dashboard-page-fallback';

export function LazyDashboardRoute({ children }: { children: ReactNode }) {
  return <Suspense fallback={<DashboardPageFallback />}>{children}</Suspense>;
}
