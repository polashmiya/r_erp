import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  BANK_ACCOUNT_CREATE,
  BANK_ACCOUNT_EDIT,
  BANK_ACCOUNT_LOCATION,
  BANK_ACCOUNT_VIEW,
} from './constants';

const handle = { feature: BANK_ACCOUNT_LOCATION };

export const bankAccountRoutes: RouteObject[] = [
  {
    path: BANK_ACCOUNT_LOCATION,
    handle,
    lazy: lazyPage(() => import('./pages/BankAccountListPage'), 'BankAccountListPage'),
  },
  {
    path: BANK_ACCOUNT_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/BankAccountCreatePage'), 'BankAccountCreatePage'),
  },
  {
    path: BANK_ACCOUNT_EDIT,
    handle,
    lazy: lazyPage(() => import('./pages/BankAccountEditPage'), 'BankAccountEditPage'),
  },
  {
    path: BANK_ACCOUNT_VIEW,
    handle,
    lazy: lazyPage(() => import('./pages/BankAccountViewPage'), 'BankAccountViewPage'),
  },
];
