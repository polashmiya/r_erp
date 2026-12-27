import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { DEPARTMENT_LOCATION } from './constants';

export const departmentRoutes: RouteObject[] = [
  {
    path: DEPARTMENT_LOCATION,
    handle: { feature: DEPARTMENT_LOCATION },
    lazy: lazyPage(() => import('./pages/DepartmentPage'), 'DepartmentPage'),
  },
];
