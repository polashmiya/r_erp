import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { STATEMENTS_LOCATION } from './constants';

export const financialStatementsRoutes: RouteObject[] = [
  {
    path: STATEMENTS_LOCATION,
    handle: { feature: STATEMENTS_LOCATION },
    lazy: lazyPage(() => import('./pages/FinancialStatementsPage'), 'FinancialStatementsPage'),
  },
];
