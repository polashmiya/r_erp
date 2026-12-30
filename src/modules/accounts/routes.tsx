import type { RouteObject } from 'react-router';
import { bankAccountRoutes } from './bank-account/routes';
import { chartOfAccountsRoutes } from './chart-of-accounts/routes';
import { journalEntryRoutes } from './journal-entry/routes';
import { supplierPaymentRoutes } from './supplier-payment/routes';

export const accountsRoutes: RouteObject[] = [
  ...supplierPaymentRoutes,
  ...chartOfAccountsRoutes,
  ...bankAccountRoutes,
  ...journalEntryRoutes,
];
