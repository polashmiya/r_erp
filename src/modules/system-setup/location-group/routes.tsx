import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { LOCATION_GROUP_LOCATION } from './constants';

export const locationGroupRoutes: RouteObject[] = [
  {
    path: LOCATION_GROUP_LOCATION,
    handle: { feature: LOCATION_GROUP_LOCATION },
    lazy: lazyPage(() => import('./pages/LocationGroupPage'), 'LocationGroupPage'),
  },
];
