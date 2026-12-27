import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { CATEGORY_LOCATION } from './constants';

export const categoryRoutes: RouteObject[] = [
  {
    path: CATEGORY_LOCATION,
    handle: { feature: CATEGORY_LOCATION },
    lazy: lazyPage(() => import('./pages/CategoryPage'), 'CategoryPage'),
  },
];
