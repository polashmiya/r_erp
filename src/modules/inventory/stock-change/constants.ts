export const STOCK_CHANGES = {
  itemDispose: {
    typeId: 29,
    list: '/Inventory/ItemDispose',
    create: '/Inventory/ItemDisposeCreate',
    edit: '/Inventory/ItemDisposeEdit',
    view: '/Inventory/ItemDisposeView',
    exportFile: 'Item_Dispose',
  },
} as const;

export type StockChangeKind = keyof typeof STOCK_CHANGES;

export const editPath = (kind: StockChangeKind, id: number) =>
  `${STOCK_CHANGES[kind].edit}?id=${id}`;
export const viewPath = (kind: StockChangeKind, id: number) =>
  `${STOCK_CHANGES[kind].view}?id=${id}`;

export const STOCK_CHANGE_API = {
  list: '/Inventory/GetItemDisposeList',
  details: '/Inventory/GetItemDisposeById',
  items: '/Inventory/SearchItemDisposeItems',
  itemsByBarcodes: '/Inventory/GetItemDisposeItemsByBarcodes',
  itemStock: '/Inventory/GetItemDisposeItemStock',
  save: '/Inventory/SaveItemDispose',
  remove: '/Inventory/DeleteItemDispose',
};

export const STATUSES = ['Draft', 'Pending', 'In Review', 'Approved', 'Rejected'] as const;

export const LIST_MONTHS = 8;
export const BARCODES_MAX = 500;
export const REMARKS_MAX = 200;
