import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { MINOR_CATEGORY_LOCATION } from './constants';

export const minorCategoryRoutes: RouteObject[] = [
  {
    path: MINOR_CATEGORY_LOCATION,
    handle: { feature: MINOR_CATEGORY_LOCATION },
    lazy: lazyPage(() => import('./pages/MinorCategoryPage'), 'MinorCategoryPage'),
  },
];
