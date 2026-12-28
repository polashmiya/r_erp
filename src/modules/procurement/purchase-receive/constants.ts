export const PURCHASE_RECEIVE_LOCATION = '/Procurement/PurchaseReceive';
export const PURCHASE_RECEIVE_CREATE = '/Procurement/PurchaseReceiveCreate';
export const PURCHASE_RECEIVE_EDIT = '/Procurement/PurchaseReceiveEdit';
export const PURCHASE_RECEIVE_VIEW = '/Procurement/PurchaseReceiveView';

export const receiveEditPath = (id: number) => `${PURCHASE_RECEIVE_EDIT}?id=${id}`;
export const receiveViewPath = (id: number) => `${PURCHASE_RECEIVE_VIEW}?id=${id}`;

export const PURCHASE_RECEIVE_API = {
  list: '/Purchase/GetPurchaseReceiveList',
  details: '/Purchase/GetPurchaseReceiveById',
  items: '/Purchase/SearchPurchaseReceiveItems',
  itemHistory: '/Purchase/GetPurchaseReceiveItemHistory',
  suppliers: '/Purchase/GetPurchaseReceiveSuppliers',
  paymentTypes: '/Purchase/GetPurchaseReceivePaymentTypes',
  saveDraft: '/Purchase/SavePurchaseReceiveDraft',
  save: '/Purchase/SavePurchaseReceive',
  receiveDraft: '/Purchase/ReceivePurchaseReceiveDraft',
  deleteDraft: '/Purchase/DeletePurchaseReceiveDraft',
  print: '/Reports/GetPurchaseReceiveViewPrint',
};

export const PURCHASE_RECEIVE_EXPORT_FILE = 'Purchase_Receive';

export const RECEIVE_STATUSES = ['Draft', 'Received'] as const;
export const VAT_MODES = [0, 1, 2] as const;

export const SUPPLIER_TOP = 50;
export const ITEM_SEARCH_TOP = 30;
export const ITEM_SUGGESTION_TOP = 20;
export const ITEM_HISTORY_TOP = 10;
export const REFERENCE_MAX = 50;
export const PERCENT_MAX = 100;
export const DECIMALS = 4;
export const ITEM_SEARCH_KEY = 'F4';
