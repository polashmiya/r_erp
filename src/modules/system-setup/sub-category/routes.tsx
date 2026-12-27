import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { SUB_CATEGORY_LOCATION } from './constants';

export const subCategoryRoutes: RouteObject[] = [
  {
    path: SUB_CATEGORY_LOCATION,
    handle: { feature: SUB_CATEGORY_LOCATION },
    lazy: lazyPage(() => import('./pages/SubCategoryPage'), 'SubCategoryPage'),
  },
];
