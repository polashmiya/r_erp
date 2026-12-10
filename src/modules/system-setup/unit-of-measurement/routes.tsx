import { redirect, type RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { UOM_LOCATION, UOM_PATH } from './constants';

export const uomRoutes: RouteObject[] = [
  {
    path: UOM_LOCATION,
    handle: { feature: UOM_LOCATION },
    lazy: lazyPage(() => import('./pages/UomPage'), 'UomPage'),
  },
  { path: UOM_PATH, loader: () => redirect(UOM_LOCATION) },
];
