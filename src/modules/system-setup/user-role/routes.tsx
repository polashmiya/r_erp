import { redirect, type RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  USER_ROLE_ASSIGN,
  USER_ROLE_CREATE,
  USER_ROLE_EDIT,
  USER_ROLE_LOCATION,
  USER_ROLE_ROOT,
} from './constants';

const handle = { feature: USER_ROLE_LOCATION };

export const userRoleRoutes: RouteObject[] = [
  { path: USER_ROLE_ROOT, handle, loader: () => redirect(USER_ROLE_LOCATION) },
  {
    path: USER_ROLE_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/UserRoleListPage'), 'UserRoleListPage'),
  },
  {
    path: USER_ROLE_CREATE,
    handle: { ...handle, action: 'create' },
    lazy: lazyPage(() => import('./pages/UserRoleCreatePage'), 'UserRoleCreatePage'),
  },
  {
    path: USER_ROLE_EDIT,
    handle: { ...handle, action: 'edit' },
    lazy: lazyPage(() => import('./pages/UserRoleEditPage'), 'UserRoleEditPage'),
  },
  {
    path: USER_ROLE_ASSIGN,
    handle: { ...handle, action: 'edit' },
    lazy: lazyPage(() => import('./pages/AssignUsersPage'), 'AssignUsersPage'),
  },
];
