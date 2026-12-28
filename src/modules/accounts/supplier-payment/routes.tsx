import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  PAYMENT_BY_GRN_CREATE,
  SUPPLIER_DUE_INVOICES,
  SUPPLIER_PAYMENT,
  SUPPLIER_PAYMENT_CREATE,
  SUPPLIER_PAYMENT_PAID,
} from './constants';

const handle = { feature: SUPPLIER_PAYMENT };

export const supplierPaymentRoutes: RouteObject[] = [
  {
    path: SUPPLIER_PAYMENT,
    handle,
    lazy: lazyPage(() => import('./pages/DueListPage'), 'DueListPage'),
  },
  {
    path: SUPPLIER_PAYMENT_PAID,
    handle,
    lazy: lazyPage(() => import('./pages/PaidListPage'), 'PaidListPage'),
  },
  {
    path: SUPPLIER_DUE_INVOICES,
    handle,
    lazy: lazyPage(() => import('./pages/InvoiceListPage'), 'InvoiceListPage'),
  },
  {
    path: SUPPLIER_PAYMENT_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/PaySupplierPage'), 'PaySupplierPage'),
  },
  {
    path: PAYMENT_BY_GRN_CREATE,
    handle,
    lazy: lazyPage(() => import('./pages/PayGrnsPage'), 'PayGrnsPage'),
  },
];
