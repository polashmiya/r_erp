import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { LOCATION_LOCATION } from './constants';

export const locationRoutes: RouteObject[] = [
  {
    path: LOCATION_LOCATION,
    handle: { feature: LOCATION_LOCATION },
    lazy: lazyPage(() => import('./pages/LocationPage'), 'LocationPage'),
  },
];
