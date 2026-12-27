import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { SUPPLIER_GROUP_LOCATION } from './constants';

export const supplierGroupRoutes: RouteObject[] = [
  {
    path: SUPPLIER_GROUP_LOCATION,
    handle: { feature: SUPPLIER_GROUP_LOCATION },
    lazy: lazyPage(() => import('./pages/SupplierGroupPage'), 'SupplierGroupPage'),
  },
];
