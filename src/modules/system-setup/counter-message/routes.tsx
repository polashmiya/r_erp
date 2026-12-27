import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  COUNTER_MESSAGE_CREATE,
  COUNTER_MESSAGE_EDIT,
  COUNTER_MESSAGE_LOCATION,
} from './constants';

const handle = { feature: COUNTER_MESSAGE_LOCATION };

export const counterMessageRoutes: RouteObject[] = [
  {
    path: COUNTER_MESSAGE_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/CounterMessageListPage'), 'CounterMessageListPage'),
  },
  {
    path: COUNTER_MESSAGE_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/CounterMessageCreatePage'), 'CounterMessageCreatePage'),
  },
  {
    path: COUNTER_MESSAGE_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/CounterMessageEditPage'), 'CounterMessageEditPage'),
  },
];
