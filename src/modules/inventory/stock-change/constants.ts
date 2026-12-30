import { paths } from '@/config/paths';

export const STOCK_CHANGES = {
  itemDispose: {
    typeId: 29,
    list: '/Inventory/ItemDispose',
    create: '/Inventory/ItemDisposeCreate',
    edit: '/Inventory/ItemDisposeEdit',
    view: paths.itemDisposeView,
    exportFile: 'Item_Dispose',
  },
  stockAdjustment: {
    typeId: 28,
    list: '/Inventory/StockAdjustment',
    create: '/Inventory/StockAdjustmentCreate',
    edit: '/Inventory/StockAdjustmentEdit',
    view: paths.stockAdjustmentView,
    exportFile: 'Stock_Adjustment',
  },
} as const;

export type StockChangeKind = keyof typeof STOCK_CHANGES;

export const LINE_LABELS = {
  itemDispose: {
    stock: 'stockChange.stock',
    entered: 'itemDispose.qty',
    result: 'stockChange.stockAfter',
  },
  stockAdjustment: {
    stock: 'stockChange.systemStock',
    entered: 'stockChange.physicalStock',
    result: 'stockAdjustment.qty',
  },
};

export const KINDS = Object.keys(STOCK_CHANGES) as StockChangeKind[];

export const kindOf = (typeId: number): StockChangeKind =>
  typeId === STOCK_CHANGES.stockAdjustment.typeId ? 'stockAdjustment' : 'itemDispose';

const ALL_TYPES = 0;

export const APPROVALS = {
  itemDisposeApproval: {
    typeId: ALL_TYPES,
    list: '/Inventory/ItemDisposeApproval',
    view: '/Inventory/ItemDisposeApprovalView',
    exportFile: 'Item_Dispose_Approval',
  },
  stockAdjustmentApproval: {
    typeId: STOCK_CHANGES.stockAdjustment.typeId,
    list: '/Inventory/StockAdjustmentApproval',
    view: '/Inventory/StockAdjustmentApprovalView',
    exportFile: 'Stock_Adjustment_Approval',
  },
} as const;

export type ApprovalKind = keyof typeof APPROVALS;

export const editPath = (kind: StockChangeKind, id: number) =>
  `${STOCK_CHANGES[kind].edit}?id=${id}`;
export const viewPath = (kind: StockChangeKind, id: number) =>
  `${STOCK_CHANGES[kind].view}?id=${id}`;
export const approvalViewPath = (approval: ApprovalKind, id: number) =>
  `${APPROVALS[approval].view}?id=${id}`;

export const STOCK_CHANGE_API = {
  list: '/Inventory/GetItemDisposeList',
  approvalList: '/Inventory/GetItemDisposeApprovalList',
  details: '/Inventory/GetItemDisposeById',
  items: '/Inventory/SearchItemDisposeItems',
  itemsByBarcodes: '/Inventory/GetItemDisposeItemsByBarcodes',
  itemStock: '/Inventory/GetItemDisposeItemStock',
  save: '/Inventory/SaveItemDispose',
  remove: '/Inventory/DeleteItemDispose',
  review: '/Inventory/SendItemDisposeToReview',
  approve: '/Inventory/ApproveItemDispose',
  reject: '/Inventory/RejectItemDispose',
};

export const STATUSES = ['Draft', 'Pending', 'In Review', 'Approved', 'Rejected'] as const;
export const OPEN_STATUSES = ['Pending', 'In Review'] as const;

export const LIST_MONTHS = 8;
export const BARCODES_MAX = 500;
export const REPORT_ROWS = 50;
export const REMARKS_MAX = 200;
