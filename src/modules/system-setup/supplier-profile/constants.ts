const base = '/SystemSetup/SupplierProfile';

export const SUPPLIER_PROFILE_LOCATION = base;
export const SUPPLIER_CREATE = '/SystemSetup/SupplierProfileCreate';
export const SUPPLIER_EDIT = '/SystemSetup/SupplierProfileEdit';
export const SUPPLIER_VIEW = '/SystemSetup/SupplierProfileView';

export const supplierEditPath = (id: number) => `${SUPPLIER_EDIT}?id=${id}`;
export const supplierViewPath = (id: number) => `${SUPPLIER_VIEW}?id=${id}`;
export const supplierCopyPath = (id: number) => `${SUPPLIER_CREATE}?copyFrom=${id}`;

export const SUPPLIER_PROFILE_API = {
  list: `${base}/GetSupplierList`,
  stats: `${base}/GetSupplierStats`,
  details: `${base}/GetSupplierById`,
  create: `${base}/CreateSupplier`,
  edit: `${base}/EditSupplier`,
  toggleStatus: `${base}/ToggleSupplierStatus`,
  statistics: `${base}/GetSupplierStatistics`,
  purchases: `${base}/GetSupplierPurchaseHistory`,
  paymentTypes: `${base}/GetPaymentTypeList`,
  banks: `${base}/GetBankList`,
  bankBranches: `${base}/GetBankBranchList`,
  mobileBanking: `${base}/GetMobileBankingList`,
  attachments: `${base}/GetSupplierAttachments`,
  uploadAttachments: `${base}/UploadSupplierAttachments`,
  downloadAttachment: `${base}/DownloadSupplierAttachment`,
  removeAttachment: `${base}/RemoveSupplierAttachment`,
};

export const SUPPLIER_EXPORT_FILE = 'Supplier_Profile';

export const SUPPLIER_TYPES = ['vat', 'foreign', 'anonymous'];

export const CREDIT_PAYMENT = 'credit';

export const PURCHASE_PAGE_SIZE = 10;

export const PHONE_PATTERN = /^\+?[0-9][0-9\-\s]{5,19}$/;
export const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const NO_SPACE_PATTERN = /^\S+$/;

export const MAX_AMOUNT = 999_999_999_999;
export const MAX_CREDIT_DAYS = 3650;

export const PROFILE_MAX_LENGTH = {
  name: 200,
  code: 50,
  short: 100,
  phone: 20,
  taxId: 50,
};
