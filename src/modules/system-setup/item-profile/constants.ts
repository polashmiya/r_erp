import { paths } from '@/config/paths';

const base = '/SystemSetup/ItemProfile';

export const ITEM_PROFILE_LOCATION = base;
export const ITEM_CREATE = '/SystemSetup/ItemProfileCreate';
export const ITEM_EDIT = '/SystemSetup/ItemProfileEdit';
export const ITEM_VIEW = paths.itemProfileView;

export const itemEditPath = (id: number) => `${ITEM_EDIT}?id=${id}`;
export const itemViewPath = (id: number) => `${ITEM_VIEW}?id=${id}`;
export const itemCopyPath = (id: number) => `${ITEM_CREATE}?copyFrom=${id}`;

export const ITEM_PROFILE_API = {
  list: `${base}/GetItemList`,
  stats: `${base}/GetItemStats`,
  details: `${base}/GetItemById`,
  create: `${base}/CreateItem`,
  edit: `${base}/EditItem`,
  toggleStatus: `${base}/ToggleItemStatus`,
  stock: `${base}/GetItemWarehouseStock`,
  types: `${base}/GetItemTypeList`,
  units: `${base}/GetUomList`,
  supplyTypes: `${base}/GetVatSupplyTypeList`,
  vatSetups: `${base}/GetVatSetupList`,
  masterItems: `${base}/GetMasterItemList`,
  uploadImage: `${base}/UploadItemImage`,
  removeImage: `${base}/RemoveItemImage`,
  attachments: `${base}/GetItemAttachments`,
  uploadAttachments: `${base}/UploadItemAttachments`,
  downloadAttachment: `${base}/DownloadItemAttachment`,
  removeAttachment: `${base}/RemoveItemAttachment`,
};

export const ITEM_EXPORT_FILE = 'Item_Profile';
export const ITEM_EXPORT_MAX = 10_000;

export const SUPPLIER_OPTIONS_SIZE = 5000;

export const STOCK_LEVELS = ['gt0', 'eq0', 'lt0', 'range'];

export const SALES_SETUPS = ['none', 'negative', 'multiple'] as const;
export const PRICE_BASES = ['cost', 'sale'] as const;
export const PRICE_UNITS = ['percent', 'amount'] as const;
