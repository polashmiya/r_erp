import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  CUSTOMER_CREATE,
  CUSTOMER_EDIT,
  CUSTOMER_PROFILE_LOCATION,
  CUSTOMER_VIEW,
} from './constants';

const handle = { feature: CUSTOMER_PROFILE_LOCATION };

export const customerProfileRoutes: RouteObject[] = [
  {
    path: CUSTOMER_PROFILE_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/CustomerProfileListPage'), 'CustomerProfileListPage'),
  },
  {
    path: CUSTOMER_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/CustomerProfileCreatePage'), 'CustomerProfileCreatePage'),
  },
  {
    path: CUSTOMER_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/CustomerProfileEditPage'), 'CustomerProfileEditPage'),
  },
  {
    path: CUSTOMER_VIEW,
    handle,
    lazy: lazyPage(() => import('./pages/CustomerProfileViewPage'), 'CustomerProfileViewPage'),
  },
];
