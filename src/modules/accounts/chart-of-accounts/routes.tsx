import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { CHART_LOCATION } from './constants';

export const chartOfAccountsRoutes: RouteObject[] = [
  {
    path: CHART_LOCATION,
    handle: { feature: CHART_LOCATION },
    lazy: lazyPage(() => import('./pages/ChartOfAccountsPage'), 'ChartOfAccountsPage'),
  },
];
