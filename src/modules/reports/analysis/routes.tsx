import type { RouteObject } from 'react-router';
import { lazyPage } from '@/shared/utils';
import {
  CUSTOMER_ANALYSIS_LOCATION,
  DISCOUNT_LOCATION,
  INVOICE_REGISTER_LOCATION,
  ITEM_DISPOSAL_LOCATION,
  ITEM_LEDGER_LOCATION,
  PAYMENTS_LOCATION,
  PROFIT_LOSS_LOCATION,
  PURCHASE_RECEIVED_LOCATION,
  PURCHASE_RETURNED_LOCATION,
  SALES_ANALYSIS_LOCATION,
  STOCK_ADJUSTMENT_LOCATION,
  SUPPLIER_ANALYSIS_LOCATION,
} from './constants';

const pages = () => import('./pages/AnalysisPages');

export const analysisRoutes: RouteObject[] = [
  {
    path: PURCHASE_RECEIVED_LOCATION,
    handle: { feature: PURCHASE_RECEIVED_LOCATION },
    lazy: lazyPage(pages, 'PurchaseReceivedPage'),
  },
  {
    path: PURCHASE_RETURNED_LOCATION,
    handle: { feature: PURCHASE_RETURNED_LOCATION },
    lazy: lazyPage(pages, 'PurchaseReturnedPage'),
  },
  {
    path: ITEM_DISPOSAL_LOCATION,
    handle: { feature: ITEM_DISPOSAL_LOCATION },
    lazy: lazyPage(pages, 'ItemDisposalPage'),
  },
  {
    path: STOCK_ADJUSTMENT_LOCATION,
    handle: { feature: STOCK_ADJUSTMENT_LOCATION },
    lazy: lazyPage(pages, 'StockAdjustmentPage'),
  },
  {
    path: SUPPLIER_ANALYSIS_LOCATION,
    handle: { feature: SUPPLIER_ANALYSIS_LOCATION },
    lazy: lazyPage(pages, 'SupplierAnalysisPage'),
  },
  {
    path: SALES_ANALYSIS_LOCATION,
    handle: { feature: SALES_ANALYSIS_LOCATION },
    lazy: lazyPage(pages, 'SalesAnalysisPage'),
  },
  {
    path: PROFIT_LOSS_LOCATION,
    handle: { feature: PROFIT_LOSS_LOCATION },
    lazy: lazyPage(pages, 'ProfitLossPage'),
  },
  {
    path: DISCOUNT_LOCATION,
    handle: { feature: DISCOUNT_LOCATION },
    lazy: lazyPage(pages, 'DiscountPage'),
  },
  {
    path: CUSTOMER_ANALYSIS_LOCATION,
    handle: { feature: CUSTOMER_ANALYSIS_LOCATION },
    lazy: lazyPage(pages, 'CustomerAnalysisPage'),
  },
  {
    path: ITEM_LEDGER_LOCATION,
    handle: { feature: ITEM_LEDGER_LOCATION },
    lazy: lazyPage(pages, 'ItemLedgerPage'),
  },
  {
    path: PAYMENTS_LOCATION,
    handle: { feature: PAYMENTS_LOCATION },
    lazy: lazyPage(pages, 'PaymentsPage'),
  },
  {
    path: INVOICE_REGISTER_LOCATION,
    handle: { feature: INVOICE_REGISTER_LOCATION },
    lazy: lazyPage(pages, 'InvoiceRegisterPage'),
  },
];
