import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import { WALLET_CREATE, WALLET_EDIT, WALLET_LOCATION, WALLET_VIEW } from './constants';

const handle = { feature: WALLET_LOCATION };

export const walletRoutes: RouteObject[] = [
  {
    path: WALLET_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/WalletListPage'), 'WalletListPage'),
  },
  {
    path: WALLET_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/WalletCreatePage'), 'WalletCreatePage'),
  },
  {
    path: WALLET_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/WalletEditPage'), 'WalletEditPage'),
  },
  {
    path: WALLET_VIEW,
    handle,
    lazy: lazyPage(() => import('./pages/WalletViewPage'), 'WalletViewPage'),
  },
];
