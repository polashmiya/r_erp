import type { RouteObject } from 'react-router';
import { paths } from '@/config/paths';
import { lazyPage } from '@/shared/utils';

export const profileRoutes: RouteObject[] = [
  {
    path: paths.profile,
    lazy: lazyPage(() => import('./pages/ProfilePage'), 'ProfilePage'),
  },
];
