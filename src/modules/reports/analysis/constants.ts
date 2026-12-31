import type { FilterKey } from './types';

export const PURCHASE_RECEIVED_LOCATION = '/Reports/PurchaseReceivedReport';
export const PURCHASE_RETURNED_LOCATION = '/Reports/PurchaseReturnReport';
export const ITEM_DISPOSAL_LOCATION = '/Reports/ItemDisposalReport';
export const STOCK_ADJUSTMENT_LOCATION = '/Reports/StockAdjustmentReport';
export const SUPPLIER_ANALYSIS_LOCATION = '/Reports/SupplierAnalysisReport';
export const SALES_ANALYSIS_LOCATION = '/Reports/SalesAnalysisReport';
export const PROFIT_LOSS_LOCATION = '/Reports/NetProfitLossReport';
export const DISCOUNT_LOCATION = '/Reports/DiscountReport';
export const ITEM_LEDGER_LOCATION = '/Reports/ItemLedger';
export const PAYMENTS_LOCATION = '/Reports/PaymentReport';
export const INVOICE_REGISTER_LOCATION = '/Reports/InvoiceRegisterReport';
export const CUSTOMER_ANALYSIS_LOCATION = '/Reports/CustomerAnalysis';

export const ANALYSIS_API = {
  suppliers: '/Reports/GetSupplierList',
  items: '/Reports/GetItemList',
  customers: '/Reports/GetCustomerList',
  customerGroups: '/Reports/GetCustomerGroupList',
  purchaseUsers: '/Reports/GetPurchaseUserList',
  receives: '/Reports/GetGRNList',
  received: '/Reports/GetPurchaseReceiveAnalysisReport',
  returns: '/Reports/GetReturnNoList',
  returned: '/Reports/GetPurchaseReturnAnalysisReport',
  disposes: '/Reports/GetItemDisposeNoList',
  disposed: '/Reports/GetItemDisposeAnalysisReport',
  disposedByMonth: '/Reports/GetItemDisposeMonthSummary',
  adjustments: '/Reports/GetItemAdjustmentNoList',
  adjusted: '/Reports/GetItemAdjustmentAnalysisReport',
  adjustedByMonth: '/Reports/GetItemAdjustmentMonthSummary',
  adjustmentMovement: '/Reports/GetItemAdjustmentStockMovement',
  bySupplier: '/Reports/GetSupplierAnalysisReport',
  sales: '/Reports/GetSalesAnalysisReport',
  profit: '/Reports/GetProfitLossSummaryDetails',
  discounts: '/Reports/GetItemDiscountList',
  specialDiscounts: '/Reports/GetSpecialDiscountList',
  productDiscount: '/Reports/GetProductDiscountReport',
  specialDiscount: '/Reports/GetSpecialDiscountReport',
  customerAnalysis: '/Reports/GetCustomerAnalysisReport',
  payments: '/Reports/GetPaymentMethodCollectionSummary',
  paymentMethods: '/Reports/GetPaymentMethodList',
  counters: '/Reports/GetPOSCounterList',
  users: '/Reports/GetUserList',
  invoiceRegister: '/Reports/GetInvoiceRegisterReport',
  invoiceNumbers: '/Reports/GetInvoiceListForInvoiceRegisterReport',
  receipt: '/Reports/DownloadInvoiceRdlcPdf',
  receiptDuplicate: '/Reports/DownloadInvoiceRdlcPdfDuplicate',
  itemHistory: '/Reports/GetItemHistorySummary',
  itemHistoryLines: '/Reports/GetItemHistoryDetails',
  itemStock: '/Reports/GetCurrentStockWarehouseAndSellingPriceWise',
  itemsByBarcode: '/Reports/VerifyItemsByBarCodes',
  transactionTypes: '/Reports/GetTransactionType',
};

export const PLACE_FILTERS = ['branchIds', 'warehouseIds'] as const;
export const CLASS_FILTERS = [
  'departmentIds',
  'categoryIds',
  'subCategoryIds',
  'minorCategoryIds',
] as const;
export const COMMON_FILTERS = [
  ...PLACE_FILTERS,
  'documentIds',
  'supplierIds',
  'userIds',
  ...CLASS_FILTERS,
  'itemIds',
] as const;
export const FILTER_KEYS = [
  ...COMMON_FILTERS,
  'customerGroupIds',
  'customerIds',
  'transactionTypeIds',
  'counterIds',
  'paymentMethodIds',
] as const;

export const FILTER_CHILDREN: Partial<Record<FilterKey, FilterKey[]>> = {
  branchIds: ['warehouseIds', 'counterIds'],
  departmentIds: ['categoryIds', 'subCategoryIds', 'minorCategoryIds'],
  categoryIds: ['subCategoryIds', 'minorCategoryIds'],
  subCategoryIds: ['minorCategoryIds'],
};

export const PARENT_FIELDS = ['DimDeptName', 'DimCatName', 'DimSubCatName', 'DimMinorCatName'];
export const GROUP_FIELDS = ['GrpDeptName', 'GrpCatName', 'GrpSubCatName', 'GrpName'];
export const GROUP_SEPARATOR = ' › ';

export const ANY_MIN = -1_000_000_000_000;
export const ANY_MAX = 1_000_000_000_000;
export const ALL_ROWS = 500_000;
export const PRINT_ROWS_MAX = 5_000;
export const TOP_COUNT = 20;
export const MAX_SUPPLIERS = 15;
export const MAX_ITEMS = 50;

export const ANALYSIS_PAGE_SIZE = 50;
export const ANALYSIS_PAGE_SIZES = [50, 100, 200, 500];
