import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  POS_COUNTER_CREATE,
  POS_COUNTER_EDIT,
  POS_COUNTER_LOCATION,
  POS_COUNTER_VIEW,
} from './constants';

const handle = { feature: POS_COUNTER_LOCATION };

export const posCounterRoutes: RouteObject[] = [
  {
    path: POS_COUNTER_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/CounterListPage'), 'CounterListPage'),
  },
  {
    path: POS_COUNTER_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/CounterCreatePage'), 'CounterCreatePage'),
  },
  {
    path: POS_COUNTER_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/CounterEditPage'), 'CounterEditPage'),
  },
  {
    path: POS_COUNTER_VIEW,
    handle,
    lazy: lazyPage(() => import('./pages/CounterViewPage'), 'CounterViewPage'),
  },
];
