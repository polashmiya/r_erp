import { redirect, type RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { VAT_LOCATION, VAT_PATH } from './constants';

export const vatSetupRoutes: RouteObject[] = [
  {
    path: VAT_LOCATION,
    handle: { feature: VAT_LOCATION },
    lazy: lazyPage(() => import('./pages/VatSetupPage'), 'VatSetupPage'),
  },
  { path: VAT_PATH, loader: () => redirect(VAT_LOCATION) },
];
