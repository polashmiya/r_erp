import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { CUSTOMER_GROUP_LOCATION } from './constants';

export const customerGroupRoutes: RouteObject[] = [
  {
    path: CUSTOMER_GROUP_LOCATION,
    handle: { feature: CUSTOMER_GROUP_LOCATION },
    lazy: lazyPage(() => import('./pages/CustomerGroupPage'), 'CustomerGroupPage'),
  },
];
