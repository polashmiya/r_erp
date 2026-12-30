const base = '/Accounts';

export const JOURNAL_LOCATION = `${base}/JournalEntry`;
export const JOURNAL_PENDING = `${base}/JournalEntryPending`;
export const JOURNAL_CREATE = `${base}/JournalEntryCreate`;
export const JOURNAL_EDIT = `${base}/JournalEntryEdit`;
export const JOURNAL_APPROVAL = `${base}/JournalApproval`;

export const journalEditPath = (id: number) => `${JOURNAL_EDIT}?id=${id}`;

export const JOURNAL_API = {
  posted: `${base}/GetBusinessTransactionLandingPagination`,
  pending: `${base}/PendingJournalVoucherLandingPasignation`,
  access: `${base}/GetJournalUserAccess`,
  heads: `${base}/GetChartOfAccDdlForJournal`,
  categories: `${base}/GetChartOfAccCategoryDDL`,
  partners: `${base}/GetPartnerDdlSearch`,
  balance: `${base}/GetChartOfAccWiseCurrentBalance`,
  createCashBank: `${base}/CreateAccountingForCashBank`,
  editCashBank: `${base}/EditAccountingForCashBank`,
  createAdjustment: `${base}/CreateVoucherAdjustment`,
  editAdjustment: `${base}/EditVoucherAdjustment`,
  changeDate: `${base}/ChangePostedVoucherDate`,
  deletePosted: `${base}/DeletePostedVoucher`,
  process: `${base}/ApproveVoucherAdjustment`,
  templates: `${base}/GetVoucherTemplateDDL`,
  template: `${base}/GetVoucherTemplateById`,
  createTemplate: `${base}/CreateVoucherTemplate`,
  updateTemplate: `${base}/UpdateVoucherTemplate`,
  deleteTemplate: `${base}/DeleteVoucherTemplate`,
  createTemplateAndVoucher: `${base}/CreateVoucherTemplateAndPost`,
};

export const VOUCHER = {
  cashReceive: 1,
  cashPayment: 2,
  bankReceive: 3,
  bankPayment: 4,
  journal: 5,
  contra: 6,
} as const;

export const VOUCHER_TYPES = Object.values(VOUCHER);
export const SYSTEM_VOUCHER_TYPES = [7, 8, 9] as const;

export const INSTRUMENT_TYPES = [
  'Cheque',
  'Advise',
  'BEFTN',
  'RTGS',
  'NPSB',
  'EFTN',
  'Bank Deposit',
  'Pay Order',
  'Fund Transfer',
] as const;

export const PARTNER_TYPE_BY_HEAD: Record<number, 'Customer' | 'Supplier'> = {
  3: 'Customer',
  13: 'Supplier',
};

export const CASH_CATEGORY_ID = 1;
export const CASH_CLASS_ID = 1;

export const OVERDRAFT_TYPE = 8;
export const JOURNAL_LIST_DAYS = 7;
export const BANK_ACCOUNT_MAX = 10_000;
export const AMOUNT_DECIMALS = 2;
export const TEXT_MAX = 500;
export const INSTRUMENT_NO_MAX = 100;
export const TEMPLATE_NAME_MAX = 80;

export const POSTED_EXPORT_FILE = 'AccountingJournal';
export const PENDING_EXPORT_FILE = 'PendingVoucher';
export const APPROVAL_EXPORT_FILE = 'JournalApproval';
