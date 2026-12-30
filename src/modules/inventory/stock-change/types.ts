import type { DocumentEvent, DocumentFilters } from '@/kits/documents';
import type { STATUSES } from './constants';

export type StockChangeStatus = (typeof STATUSES)[number];

export interface StockChangeFilters extends DocumentFilters {
  status: string | null;
  branchId: string | null;
  warehouseId: string | null;
}

export interface ApprovalFilters extends StockChangeFilters {
  adjustmentTypeId: string | null;
}

interface ItemDisposeBaseDto {
  ItemDisposeId: number;
  AdjustmentTypeId: number;
  Code: string;
  TransactionDate: string;
  Status: StockChangeStatus;
  BranchId: number;
  BranchName: string;
  WarehouseId: number;
  WarehouseName: string;
  Remarks: string | null;
  ReviewComment: string | null;
  TotalItems: number;
  TotalQty: number;
  TotalCost: number;
  TotalSales: number;
  TotalUpDownQty: number;
  TotalUpDownCost: number;
  TotalUpDownSales: number;
  CreatedByName: string | null;
  CreatedAt: string | null;
  ApprovedByName: string | null;
  ApprovedAt: string | null;
  CanEdit: boolean;
  CanDelete: boolean;
  CanSendToReview: boolean;
  CanApprove: boolean;
}

export type ItemDisposeRowDto = ItemDisposeBaseDto;

export interface ItemDisposeHeaderDto extends ItemDisposeBaseDto {
  TotalSystemStock: number;
  TotalPhysicalStock: number;
  RejectReason: string | null;
  VoucherCode: string | null;
  ModifiedByName: string | null;
  ModifiedAt: string | null;
}

export interface ItemDisposeItemDto {
  ItemId: number;
  ItemCode: string | null;
  Barcode: string | null;
  ItemName: string;
  UomName: string | null;
  IsNoDecimalQty: boolean;
  SupplierName: string | null;
  LastCostPrice: number;
  AverageCostPrice: number;
  SalesPrice: number;
  CurrentStock: number;
  PendingQty: number;
}

export interface ItemDisposeLineDto extends ItemDisposeItemDto {
  ItemDisposeDetailsId: number;
  DisposeQty: number;
  StockAfter: number;
  DisposeCost: number;
  DisposeSales: number;
  SystemStock: number;
  PhysicalQty: number;
  UpDownQty: number;
  UpDownCost: number;
  UpDownSales: number;
}

export interface ItemDisposeDetailDto {
  Header: ItemDisposeHeaderDto;
  Items: ItemDisposeLineDto[];
  History: DocumentEvent[];
}

export interface ItemDisposeWarehouseStockDto {
  WarehouseId: number;
  WarehouseName: string;
  CurrentStock: number;
}

export interface ItemDisposeSaveDto {
  AccountId: number;
  BusinessUnitId: number;
  ItemDisposeId: number;
  AdjustmentTypeId: number;
  SaveAs: 'Draft' | 'Pending';
  TransactionDate: string;
  BranchId: number;
  WarehouseId: number;
  Remarks: string | null;
  Items: { ItemId: number; Qty: number }[];
}

export interface ItemDisposeSaveResultDto {
  ItemDisposeId: number;
  ItemDisposeCode: string;
  Status: StockChangeStatus;
}

export interface StockLine extends ItemDisposeItemDto {
  Qty: number | null;
  SystemStock?: number;
  stockKey?: string;
}

export interface StockSource {
  warehouseId?: number;
  asOfDate?: string | null;
  excludeItemDisposeId: number;
  adjustmentTypeId: number;
}

export interface StockChangeFormValues {
  TransactionDate: string;
  BranchId?: number;
  WarehouseId?: number;
  Remarks?: string;
  Items: StockLine[];
}
