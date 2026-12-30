import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { PURCHASE_RECEIVED_LOCATION } from './constants';

const pages = () => import('./pages/AnalysisPages');

export const analysisRoutes: RouteObject[] = [
  {
    path: PURCHASE_RECEIVED_LOCATION,
    handle: { feature: PURCHASE_RECEIVED_LOCATION },
    lazy: lazyPage(pages, 'PurchaseReceivedPage'),
  },
];
