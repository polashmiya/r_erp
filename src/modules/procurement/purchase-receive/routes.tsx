import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  PURCHASE_RECEIVE_CREATE,
  PURCHASE_RECEIVE_EDIT,
  PURCHASE_RECEIVE_LOCATION,
  PURCHASE_RECEIVE_VIEW,
} from './constants';

const handle = { feature: PURCHASE_RECEIVE_LOCATION };

export const purchaseReceiveRoutes: RouteObject[] = [
  {
    path: PURCHASE_RECEIVE_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/ReceiveListPage'), 'ReceiveListPage'),
  },
  {
    path: PURCHASE_RECEIVE_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/ReceiveCreatePage'), 'ReceiveCreatePage'),
  },
  {
    path: PURCHASE_RECEIVE_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/ReceiveEditPage'), 'ReceiveEditPage'),
  },
  {
    path: PURCHASE_RECEIVE_VIEW,
    handle,
    lazy: lazyPage(() => import('./pages/ReceiveViewPage'), 'ReceiveViewPage'),
  },
];
