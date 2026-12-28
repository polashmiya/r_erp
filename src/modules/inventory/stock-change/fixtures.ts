import type { ItemDisposeDetailDto, ItemDisposeItemDto, StockLine } from './types';

export const stockItem: ItemDisposeItemDto = {
  ItemId: 11,
  ItemCode: 'ZZT-11',
  Barcode: '880011',
  ItemName: 'ZZT soap',
  UomName: 'PCS',
  IsNoDecimalQty: true,
  SupplierName: 'ZZT supplier',
  LastCostPrice: 90,
  AverageCostPrice: 100.5,
  SalesPrice: 150,
  CurrentStock: 5,
  PendingQty: 2,
};

export const stockLine: StockLine = { ...stockItem, Qty: 2, stockKey: '2|2026-12-05' };

export const disposeDetails: ItemDisposeDetailDto = {
  Header: {
    ItemDisposeId: 5,
    AdjustmentTypeId: 29,
    Code: 'ID-ZZT-5',
    TransactionDate: '2026-12-05T00:00:00',
    Status: 'Pending',
    BranchId: 1,
    BranchName: 'ZZT branch',
    WarehouseId: 2,
    WarehouseName: 'ZZT warehouse',
    Remarks: 'ZZT broken',
    ReviewComment: null,
    RejectReason: null,
    VoucherCode: null,
    TotalItems: 1,
    TotalQty: 2,
    TotalCost: 201,
    TotalSales: 300,
    CreatedByName: 'ZZT user',
    CreatedAt: '2026-12-05T10:00:00',
    ApprovedByName: null,
    ApprovedAt: null,
    ModifiedByName: null,
    ModifiedAt: null,
    CanEdit: true,
    CanDelete: true,
  },
  Items: [
    {
      ...stockItem,
      ItemDisposeDetailsId: 50,
      DisposeQty: 2,
      StockAfter: 3,
      DisposeCost: 201,
      DisposeSales: 300,
    },
  ],
  History: [],
};
