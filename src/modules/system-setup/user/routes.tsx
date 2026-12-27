import { redirect, type RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { USER_CREATE, USER_EDIT, USER_LOCATION, USER_ROOT } from './constants';

const handle = { feature: USER_LOCATION };

export const userRoutes: RouteObject[] = [
  { path: USER_ROOT, handle, loader: () => redirect(USER_LOCATION) },
  {
    path: USER_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/UserListPage'), 'UserListPage'),
  },
  {
    path: USER_CREATE,
    handle: { ...handle, action: 'create' },
    lazy: lazyPage(() => import('./pages/UserCreatePage'), 'UserCreatePage'),
  },
  {
    path: USER_EDIT,
    handle: { ...handle, action: 'edit' },
    lazy: lazyPage(() => import('./pages/UserEditPage'), 'UserEditPage'),
  },
];
