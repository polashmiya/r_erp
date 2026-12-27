const base = '/SystemSetup/CustomerProfile';

export const CUSTOMER_PROFILE_LOCATION = base;
export const CUSTOMER_CREATE = '/SystemSetup/CustomerProfileCreate';
export const CUSTOMER_EDIT = '/SystemSetup/CustomerProfileEdit';
export const CUSTOMER_VIEW = '/SystemSetup/CustomerProfileView';

export const customerEditPath = (id: number) => `${CUSTOMER_EDIT}?id=${id}`;
export const customerViewPath = (id: number) => `${CUSTOMER_VIEW}?id=${id}`;

export const CUSTOMER_PROFILE_API = {
  list: `${base}/GetCustomerList`,
  stats: `${base}/GetCustomerStats`,
  details: `${base}/GetCustomerById`,
  create: `${base}/CreateCustomer`,
  edit: `${base}/EditCustomer`,
  toggleStatus: `${base}/ToggleCustomerStatus`,
  statistics: `${base}/GetCustomerStatistics`,
  offices: `${base}/GetCustomerBranchList`,
  pointOffers: `${base}/GetPointOfferList`,
  maritalStatuses: `${base}/GetMaritalStatusList`,
  genders: `${base}/GetGenderList`,
  attachments: `${base}/GetCustomerAttachments`,
  uploadAttachments: `${base}/UploadCustomerAttachments`,
  downloadAttachment: `${base}/DownloadCustomerAttachment`,
  removeAttachment: `${base}/RemoveCustomerAttachment`,
};

export const CUSTOMER_EXPORT_FILE = 'Customer_Profile';
export const CUSTOMER_EXPORT_MAX = 10_000;

export const CUSTOMER_TYPES = ['regular', 'foreign', 'anonymous'];

export const SINGLE = 'Single';

export const FIRST_VALID_DATE = '1900-01-01';

export const NID_PATTERN = /^[A-Za-z0-9-]+$/;

export const MAX_POINT_DAYS = 36_500;

export const CUSTOMER_MAX_LENGTH = { nid: 30, address: 500, remarks: 2000 };
