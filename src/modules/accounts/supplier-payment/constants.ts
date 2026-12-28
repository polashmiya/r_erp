export const SUPPLIER_PAYMENT = '/Accounts/SupplierPayment';
export const SUPPLIER_PAYMENT_PAID = '/Accounts/SupplierPaymentPaid';
export const SUPPLIER_DUE_INVOICES = '/Accounts/SupplierDueInvoices';
export const SUPPLIER_PAYMENT_CREATE = '/Accounts/SupplierPaymentCreate';
export const PAYMENT_BY_GRN_CREATE = '/Accounts/PaymentByGRNCreate';

export const paySupplierPath = (supplierId: number) =>
  `${SUPPLIER_PAYMENT_CREATE}?supplierId=${supplierId}`;

export const SUPPLIER_PAYMENT_API = {
  due: '/Accounts/GetSupplierPendingListForPayment',
  paid: '/Accounts/GetPaidBillAmount',
  invoices: '/Accounts/GetDueInvoicePurchase',
  supplierGrns: '/Accounts/PurchasePaymentDetailsSupplierWise',
  payableGrns: '/Accounts/PurchasePaymentByGRNDDL',
  ledgerBalance: '/Accounts/GetSupplierLedgerBalance',
  cashHeads: '/Accounts/GetChartOfAccByCashInHand',
  bankAccounts: '/Accounts/BankAccountDDL',
  adjustmentHeads: '/Accounts/GetChartOfAccExcelCashBankDDL',
  debitHeads: '/Accounts/ChartOfAccountDDL',
  employees: '/Accounts/EmployeeDDL',
  balance: '/Accounts/CashInHandBalance',
  paySupplier: '/Accounts/CreatePurchasePaymentWithoutBill',
  payGrns: '/Accounts/CreatePaymentByGRN',
  remove: '/Accounts/InactivePayment',
  pdf: '/Accounts/PurchaseBillPaidBySupplierPDF',
};

export const DUE_EXPORT_FILE = 'Supplier_Due_List';
export const PAID_EXPORT_FILE = 'Supplier_Paid_List';
export const INVOICE_EXPORT_FILE = 'Supplier_Due_Invoices';

export const PAYMENT_MODES = ['cash', 'bank', 'clear'] as const;
export const BANK_PAYMENT_TYPES = ['Cheque', 'Advise', 'BFTN', 'RTGS', 'NPSB'] as const;
export const AMOUNT_KEYS = ['rowAmount', 'adjustmentAmount', 'vds', 'tds', 'discount'] as const;

export const CASH_CATEGORY_ID = 1;
export const PAYABLE_MAX = 500;
export const GRN_PAGE_SIZE = 50;
export const MONEY_RECEIPT_MAX = 15;
export const INSTRUMENT_MAX = 100;
export const PAYEE_MAX = 200;
export const REMARKS_MAX = 500;
export const FUTURE_DAYS = 1;
