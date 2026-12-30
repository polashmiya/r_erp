import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { BOM_CREATE, BOM_EDIT, BOM_LOCATION, BOM_VIEW } from './constants';

const handle = { feature: BOM_LOCATION };
const formPages = () => import('./pages/BomFormPages');

export const billOfMaterialRoutes: RouteObject[] = [
  {
    path: BOM_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/BomListPage'), 'BomListPage'),
  },
  { path: BOM_CREATE, handle, lazy: lazyPage(formPages, 'BomCreatePage') },
  { path: BOM_EDIT, handle, lazy: lazyPage(formPages, 'BomEditPage') },
  {
    path: BOM_VIEW,
    handle,
    lazy: lazyPage(() => import('./pages/BomViewPage'), 'BomViewPage'),
  },
];
