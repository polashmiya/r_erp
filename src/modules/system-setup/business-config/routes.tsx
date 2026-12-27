import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { BUSINESS_CONFIG_LOCATION } from './constants';

export const businessConfigRoutes: RouteObject[] = [
  {
    path: BUSINESS_CONFIG_LOCATION,
    handle: { feature: BUSINESS_CONFIG_LOCATION },
    lazy: lazyPage(() => import('./pages/BusinessConfigPage'), 'BusinessConfigPage'),
  },
];
