import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';

export const dashboardRoutes: RouteObject[] = [
  {
    index: true,
    lazy: lazyPage(() => import('./pages/DashboardPage'), 'DashboardPage'),
  },
];
