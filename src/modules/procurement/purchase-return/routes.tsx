import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  PURCHASE_RETURN_CREATE,
  PURCHASE_RETURN_CREATE_WITHOUT_GRN,
  PURCHASE_RETURN_EDIT,
  PURCHASE_RETURN_LOCATION,
  PURCHASE_RETURN_VIEW,
} from './constants';

const handle = { feature: PURCHASE_RETURN_LOCATION };

export const purchaseReturnRoutes: RouteObject[] = [
  {
    path: PURCHASE_RETURN_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/ReturnListPage'), 'ReturnListPage'),
  },
  {
    path: PURCHASE_RETURN_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/ReturnCreatePage'), 'ReturnWithGrnPage'),
  },
  {
    path: PURCHASE_RETURN_CREATE_WITHOUT_GRN,
    handle,
    lazy: lazyPage(() => import('./pages/ReturnCreatePage'), 'ReturnWithoutGrnPage'),
  },
  {
    path: PURCHASE_RETURN_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/ReturnEditPage'), 'ReturnEditPage'),
  },
  {
    path: PURCHASE_RETURN_VIEW,
    handle,
    lazy: lazyPage(() => import('./pages/ReturnViewPage'), 'ReturnViewPage'),
  },
];
