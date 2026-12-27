import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { METAL_PROFILE_CREATE, METAL_PROFILE_EDIT, METAL_PROFILE_LOCATION } from './constants';

const handle = { feature: METAL_PROFILE_LOCATION };

export const metalProfileRoutes: RouteObject[] = [
  {
    path: METAL_PROFILE_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/MetalProfileListPage'), 'MetalProfileListPage'),
  },
  {
    path: METAL_PROFILE_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/MetalProfileCreatePage'), 'MetalProfileCreatePage'),
  },
  {
    path: METAL_PROFILE_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/MetalProfileEditPage'), 'MetalProfileEditPage'),
  },
];
