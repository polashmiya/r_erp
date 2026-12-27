import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { USER_ACTIVITY_LOCATION } from './constants';

export const userActivityRoutes: RouteObject[] = [
  {
    path: USER_ACTIVITY_LOCATION,
    handle: { feature: USER_ACTIVITY_LOCATION },
    lazy: lazyPage(() => import('./pages/UserActivityPage'), 'UserActivityPage'),
  },
];
