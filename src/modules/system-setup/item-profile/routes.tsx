import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { ITEM_CREATE, ITEM_EDIT, ITEM_PROFILE_LOCATION, ITEM_VIEW } from './constants';

const handle = { feature: ITEM_PROFILE_LOCATION };

export const itemProfileRoutes: RouteObject[] = [
  {
    path: ITEM_PROFILE_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/ItemProfileListPage'), 'ItemProfileListPage'),
  },
  {
    path: ITEM_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/ItemProfileCreatePage'), 'ItemProfileCreatePage'),
  },
  {
    path: ITEM_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/ItemProfileEditPage'), 'ItemProfileEditPage'),
  },
  {
    path: ITEM_VIEW,
    handle,
    lazy: lazyPage(() => import('./pages/ItemProfileViewPage'), 'ItemProfileViewPage'),
  },
];
