import type { RouteObject } from 'react-router';
import { paths } from '@/config/paths';
import { lazyPage } from '@/shared/utils';
import { CATALOG_DESIGN_LOCATION, DESIGN_CREATE } from './constants';

const handle = { feature: CATALOG_DESIGN_LOCATION };
const formPages = () => import('./pages/DesignFormPages');

export const catalogDesignRoutes: RouteObject[] = [
  {
    path: CATALOG_DESIGN_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/DesignListPage'), 'DesignListPage'),
  },
  { path: DESIGN_CREATE, handle, lazy: lazyPage(formPages, 'DesignCreatePage') },
  { path: paths.catalogDesignEdit, handle, lazy: lazyPage(formPages, 'DesignEditPage') },
];
