import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { STOCK_CHANGES } from './constants';

const dispose = STOCK_CHANGES.itemDispose;
const handle = { feature: dispose.list };

export const stockChangeRoutes: RouteObject[] = [
  {
    path: dispose.list,
    handle,
    lazy: lazyPage(() => import('./pages/DisposePages'), 'DisposeListPage'),
  },
  {
    path: dispose.create,
    handle,
    lazy: lazyPage(() => import('./pages/DisposePages'), 'DisposeCreatePage'),
  },
  {
    path: dispose.edit,
    handle,
    lazy: lazyPage(() => import('./pages/DisposePages'), 'DisposeEditPage'),
  },
  {
    path: dispose.view,
    handle,
    lazy: lazyPage(() => import('./pages/DisposePages'), 'DisposeViewPage'),
  },
];
