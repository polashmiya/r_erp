import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  SUPPLIER_CREATE,
  SUPPLIER_EDIT,
  SUPPLIER_PROFILE_LOCATION,
  SUPPLIER_VIEW,
} from './constants';

const handle = { feature: SUPPLIER_PROFILE_LOCATION };

export const supplierProfileRoutes: RouteObject[] = [
  {
    path: SUPPLIER_PROFILE_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/SupplierProfileListPage'), 'SupplierProfileListPage'),
  },
  {
    path: SUPPLIER_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/SupplierProfileCreatePage'), 'SupplierProfileCreatePage'),
  },
  {
    path: SUPPLIER_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/SupplierProfileEditPage'), 'SupplierProfileEditPage'),
  },
  {
    path: SUPPLIER_VIEW,
    handle,
    lazy: lazyPage(() => import('./pages/SupplierProfileViewPage'), 'SupplierProfileViewPage'),
  },
];
