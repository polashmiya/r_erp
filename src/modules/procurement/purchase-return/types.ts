import type { DocumentEvent, DocumentFilters, PurchasableItem, VatMode } from '@/kits/documents';
import type { RETURN_STATUSES, RETURN_TYPES } from './constants';

export type ReturnStatus = (typeof RETURN_STATUSES)[number];
export type ReturnType = (typeof RETURN_TYPES)[number];

export interface ApprovalFilters extends DocumentFilters {
  returnType: string | null;
  branchId: string | null;
  warehouseId: string | null;
  supplierId: string | null;
}

export interface ReturnFilters extends ApprovalFilters {
  status: string | null;
}

export interface PurchaseReturnRowDto {
  PurchaseReturnId: number;
  PurchaseReturnCode: string;
  ReturnTypeId: number;
  TransactionDate: string;
  SupplierId: number;
  SupplierCode: string | null;
  SupplierName: string;
  BranchId: number;
  BranchName: string;
  WarehouseId: number;
  WarehouseName: string;
  ChallanNo: string | null;
  ReturnReason: string | null;
  Remarks: string | null;
  GrnCodes: string | null;
  TotalQuantity: number;
  TotalNetAmount: number;
  Status: ReturnStatus;
  CreatedByName: string | null;
  CreatedAt: string | null;
  ApprovedByName: string | null;
  ApprovedAt: string | null;
}

export interface PurchaseReturnTotalsDto {
  TotalQuantity: number;
  TotalNetAmount: number;
}

export interface PurchaseReturnHeaderDto {
  PurchaseReturnId: number;
  PurchaseReturnCode: string;
  ReturnTypeId: number;
  TransactionDate: string;
  BranchId: number;
  BranchName: string;
  WarehouseId: number;
  WarehouseName: string;
  SupplierId: number;
  SupplierName: string;
  VatMode: VatMode;
  ReturnReason: string | null;
  Remarks: string | null;
  ChallanNo: string | null;
  VehicleInfo: string | null;
  StrAttachmentId: string | null;
  TotalQuantity: number;
  TotalFreeQuantity: number;
  TotalGrossCost: number;
  TotalDiscount: number;
  TotalVAT: number;
  TotalOtherCost: number;
  TotalNetCost: number;
  Status: ReturnStatus;
  RejectReason: string | null;
  CreatedByName: string | null;
  CreatedAt: string | null;
  ApprovedByName: string | null;
  ApprovedAt: string | null;
}

export interface PurchaseReturnLineDto {
  PurchaseReturnDetailsId: number;
  PurchaseReceiveId: number | null;
  GrnCode: string | null;
  GrnDate: string | null;
  ItemId: number;
  ItemCode: string | null;
  Barcode: string | null;
  ItemName: string;
  UomName: string | null;
  IsFree: boolean;
  Qty: number;
  CostPrice: number;
  DiscountAmount: number;
  VatPercent: number;
  VatAmount: number;
  OtherCostAmount: number;
  NetCost: number;
  SalePrice: number;
  GrnReceivedQty: number | null;
  GrnReturnableQty: number | null;
  GrnLineDiscount: number | null;
  GrnLineVat: number | null;
  GrnLineOtherCost: number | null;
  GrnVatMode: VatMode | null;
  CurrentStock: number;
}

export interface PurchaseReturnDetailsDto {
  Header: PurchaseReturnHeaderDto;
  Items: PurchaseReturnLineDto[];
  History: DocumentEvent[];
}

export interface ReturnableLineDto {
  PurchaseReceiveId: number;
  GrnCode: string;
  GrnDate: string;
  GrnVatMode: VatMode;
  ItemId: number;
  ItemCode: string | null;
  Barcode: string | null;
  ItemName: string;
  UomName: string | null;
  IsFree: boolean;
  ReceivedQty: number;
  ReturnableQty: number;
  CurrentStock: number;
  PendingReturnQty: number;
  MaxReturnQty: number;
  CostPrice: number;
  SalePrice: number;
  GrnLineDiscount: number;
  GrnLineVat: number;
  GrnLineOtherCost: number;
}

export interface GrnDto {
  PurchaseReceiveId: number;
  GrnCode: string;
  TransactionDate: string;
  SupplierInvoiceNo: string | null;
  ChallanNo: string | null;
  ReturnableQty: number;
}

export interface ReturnItemDto extends PurchasableItem {
  LastSupplierCost: number;
  LastCostPrice: number;
  SalesPrice: number;
  PurchaseVatPercentage: number;
  IsNoDecimalQty: boolean;
}

export interface GrnLine extends ReturnableLineDto {
  Qty: number | null;
}

export interface ItemLine {
  ItemId: number;
  ItemName: string;
  ItemCode: string | null;
  UomName: string | null;
  Stock: number;
  WholeQty: boolean;
  LastCost: number;
  SalePrice: number;
  Qty: number | null;
  CostPrice: number | null;
  VatPercent: number | null;
}

export interface ReturnFormValues {
  TransactionDate: string | null;
  BranchId?: number;
  WarehouseId?: number;
  SupplierId?: number;
  VatMode: VatMode;
  ReturnReason?: string;
  Remarks?: string;
  GrnLines: GrnLine[];
  ItemLines: ItemLine[];
}

export interface PurchaseReturnRequestDto {
  AccountId: number;
  BusinessUnitId: number;
  PurchaseReturnId: number;
  ReturnType: ReturnType;
  TransactionDate: string | null;
  BranchId: number;
  WarehouseId: number;
  SupplierId: number;
  VatMode: VatMode | null;
  ReturnReason: string | null;
  Remarks: string | null;
  ChallanNo: string | null;
  VehicleInfo: string | null;
  StrAttachmentId: string | null;
  Items: {
    PurchaseReceiveId?: number;
    ItemId: number;
    IsFree: boolean;
    Qty: number;
    CostPrice?: number;
    VatPercent?: number;
  }[];
}

export interface PurchaseReturnSavedDto {
  PurchaseReturnId: number;
  PurchaseReturnCode: string;
  Status: ReturnStatus;
}

export interface PurchaseReturnPrintDto {
  branchAddress: string | null;
  address: string | null;
  supplierCode: string | null;
  supplierMobile: string | null;
  originalGrnNo: string | null;
}

export interface ReturnSheet {
  details: PurchaseReturnDetailsDto;
  print: PurchaseReturnPrintDto;
}
