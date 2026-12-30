import { paths } from '@/config/paths';

export const PURCHASE_RECEIVE_LOCATION = '/Procurement/PurchaseReceive';
export const PURCHASE_RECEIVE_CREATE = '/Procurement/PurchaseReceiveCreate';
export const PURCHASE_RECEIVE_EDIT = '/Procurement/PurchaseReceiveEdit';
export const PURCHASE_RECEIVE_VIEW = paths.purchaseReceiveView;

export const receiveEditPath = (id: number) => `${PURCHASE_RECEIVE_EDIT}?id=${id}`;
export const receiveViewPath = (id: number) => `${PURCHASE_RECEIVE_VIEW}?id=${id}`;

export const PURCHASE_RECEIVE_API = {
  list: '/Purchase/GetPurchaseReceiveList',
  details: '/Purchase/GetPurchaseReceiveById',
  items: '/Purchase/SearchPurchaseReceiveItems',
  itemHistory: '/Purchase/GetPurchaseReceiveItemHistory',
  paymentTypes: '/Purchase/GetPurchaseReceivePaymentTypes',
  saveDraft: '/Purchase/SavePurchaseReceiveDraft',
  save: '/Purchase/SavePurchaseReceive',
  receiveDraft: '/Purchase/ReceivePurchaseReceiveDraft',
  deleteDraft: '/Purchase/DeletePurchaseReceiveDraft',
  print: '/Reports/GetPurchaseReceiveViewPrint',
};

export const PURCHASE_RECEIVE_EXPORT_FILE = 'Purchase_Receive';

export const RECEIVE_STATUSES = ['Draft', 'Received'] as const;

export const ITEM_HISTORY_TOP = 10;
export const REFERENCE_MAX = 50;
