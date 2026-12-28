export const PURCHASE_RETURN_LOCATION = '/Procurement/PurchaseReturn';
export const PURCHASE_RETURN_CREATE = '/Procurement/PurchaseReturnCreate';
export const PURCHASE_RETURN_CREATE_WITHOUT_GRN = '/Procurement/PurchaseReturnCreateWithoutRef';
export const PURCHASE_RETURN_EDIT = '/Procurement/PurchaseReturnEdit';
export const PURCHASE_RETURN_VIEW = '/Procurement/PurchaseReturnView';

export const returnEditPath = (id: number) => `${PURCHASE_RETURN_EDIT}?id=${id}`;
export const returnViewPath = (id: number) => `${PURCHASE_RETURN_VIEW}?id=${id}`;

export const PURCHASE_RETURN_API = {
  list: '/Purchase/GetPurchaseReturnList',
  details: '/Purchase/GetPurchaseReturnById',
  returnableLines: '/Purchase/GetPurchaseReturnableLines',
  grns: '/Purchase/GetPurchaseReturnGrns',
  items: '/Purchase/SearchPurchaseReturnItems',
  print: '/Purchase/GetPurchaseReturnViewPrint',
  save: '/Purchase/SavePurchaseReturn',
  cancel: '/Purchase/CancelPurchaseReturn',
};

export const PURCHASE_RETURN_EXPORT_FILE = 'Purchase_Return';

export const RETURN_STATUSES = ['Pending', 'Approved', 'Rejected', 'Cancelled'] as const;
export const RETURN_TYPES = ['WithRef', 'WithoutRef'] as const;
export const WITH_GRN_TYPE_ID = 2;

export const RETURNABLE_TOP = 500;
export const RETURNABLE_PAGE_SIZE = 50;
export const RETURNABLE_DAYS = 90;
export const GRN_TOP = 50;
export const REASON_MAX = 200;
export const REMARKS_MAX = 500;
export const HIGH_COST_RATIO = 1.1;
