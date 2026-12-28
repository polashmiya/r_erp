import type { Paged } from '@/shared/api';
import type { RECEIVE_STATUSES, VAT_MODES } from './constants';

export type ReceiveStatus = (typeof RECEIVE_STATUSES)[number];
export type VatMode = (typeof VAT_MODES)[number];
export type AmountType = 'Percent' | 'Amount';

export type ReceiveFilters = {
  status: string | null;
  branchId: string | null;
  warehouseId: string | null;
  supplierId: string | null;
  fromDate: string | null;
  toDate: string | null;
};

export interface PurchaseReceiveRowDto {
  PurchaseReceiveId: number;
  PurchaseReceiveCode: string;
  TransactionDate: string;
  SupplierId: number;
  SupplierName: string;
  BranchId: number;
  BranchName: string;
  WarehouseId: number;
  WarehouseName: string;
  ChallanNo: string | null;
  SupplierInvoiceNo: string | null;
  TotalQuantity: number;
  TotalFreeQuantity: number;
  TotalVAT: number;
  TotalNetCost: number;
  Status: ReceiveStatus;
  CreatedByName: string | null;
  ActionDateTime: string | null;
}

export interface PurchaseReceiveTotalsDto {
  TotalCount: number;
  TotalQuantity: number;
  TotalFreeQuantity: number;
  TotalVAT: number;
  TotalNetCost: number;
}

export interface PurchaseReceiveListDto extends Paged<PurchaseReceiveRowDto> {
  Totals: PurchaseReceiveTotalsDto;
}

export interface PurchaseReceiveHeaderDto extends PurchaseReceiveRowDto {
  PaymentTypeId: number | null;
  PaymentTypeName: string | null;
  PaymentDays: number | null;
  VatMode: VatMode;
  Remarks: string | null;
  TotalGrossCost: number;
  TotalDiscount: number;
  TotalOtherCost: number;
  TotalPaidAmount: number;
  TotalPendingAmount: number;
  CreatedAt: string | null;
  ApprovedByName: string | null;
  ApprovedAt: string | null;
}

export interface FreeItemDto {
  ItemId: number;
  ItemCode: string | null;
  ItemName: string;
  UomName: string | null;
  Qty: number;
}

export interface PurchaseReceiveLineDto {
  PurchaseReceiveDetailsId: number;
  ItemId: number;
  ItemCode: string | null;
  Barcode: string | null;
  ItemName: string;
  UomName: string | null;
  Qty: number;
  CostPrice: number;
  SalePrice: number;
  DiscountType: AmountType | null;
  DiscountValue: number;
  DiscountAmount: number;
  VatType: AmountType | null;
  VatValue: number;
  VatAmount: number;
  OtherCostType: AmountType | null;
  OtherCostValue: number;
  OtherCostAmount: number;
  NetCost: number;
  CurrentWarehouseStock: number | null;
  FreeItems: FreeItemDto[];
}

export interface PurchaseReceiveDetailsDto {
  Header: PurchaseReceiveHeaderDto;
  Items: PurchaseReceiveLineDto[];
}

export interface PurchaseItemDto {
  ItemId: number;
  ItemCode: string | null;
  BarCode: string | null;
  ItemName: string;
  UomName: string | null;
  WarehouseStock: number;
  LastCostPrice: number;
  AverageCostPrice: number;
  SalesPrice: number;
  PurchaseVatPercentage: number;
  IsNoDecimalQty: boolean;
}

export interface ItemHistoryDto {
  Item: {
    LastCostPrice: number;
    AverageCostPrice: number;
    SalesPrice: number;
    TotalStock: number;
  };
  Purchases: {
    PurchaseReceiveId: number;
    PurchaseReceiveCode: string;
    TransactionDate: string;
    SupplierName: string;
    Qty: number;
    FreeQty: number;
    CostPrice: number;
  }[];
}

export interface PurchaseSupplierDto {
  SupplierId: number;
  SupplierCode: string | null;
  SupplierName: string;
  MobileNo: string | null;
  PaymentTypeId: number | null;
  PaymentDays: number | null;
}

export interface PaymentTypeDto {
  PaymentTypeId: number;
  PaymentTypeName: string;
  RequiresPaymentDays: boolean;
}

export interface FreeLine {
  ItemId: number;
  ItemName: string;
  ItemCode: string | null;
  UomName: string | null;
  Qty: number | null;
}

export interface ReceiveLine {
  ItemId: number;
  ItemName: string;
  ItemCode: string | null;
  UomName: string | null;
  Stock: number | null;
  WholeQty: boolean;
  DefaultVat: number;
  Qty: number | null;
  CostPrice: number | null;
  SalePrice: number | null;
  DiscountType: AmountType;
  DiscountValue: number | null;
  VatType: AmountType;
  VatValue: number | null;
  OtherCostType: AmountType;
  OtherCostValue: number | null;
  FreeItems: FreeLine[];
}

export interface ReceiveFormValues {
  TransactionDate: string | null;
  BranchId?: number;
  WarehouseId?: number;
  SupplierId?: number;
  ChallanNo?: string;
  SupplierInvoiceNo?: string;
  PaymentTypeId?: number;
  PaymentDays?: number | null;
  VatMode: VatMode;
  Remarks?: string;
  Items: ReceiveLine[];
}

export interface PurchaseReceiveRequestDto {
  AccountId: number;
  BusinessUnitId: number;
  PurchaseReceiveId: number;
  TransactionDate: string | null;
  BranchId: number;
  WarehouseId: number;
  SupplierId: number;
  ChallanNo: string | null;
  SupplierInvoiceNo: string | null;
  PaymentTypeId: number | null;
  PaymentDays: number | null;
  VatMode: VatMode;
  Remarks: string | null;
  Items: {
    ItemId: number;
    Qty: number;
    CostPrice: number;
    SalePrice: number;
    DiscountType: AmountType;
    DiscountValue: number;
    VatType: AmountType | null;
    VatValue: number | null;
    OtherCostType: AmountType;
    OtherCostValue: number;
    FreeItems: { ItemId: number; Qty: number }[];
  }[];
}

export interface PurchaseReceiveSavedDto {
  PurchaseReceiveId: number;
  PurchaseReceiveCode: string;
  Status: ReceiveStatus;
}

export interface PurchaseReceivePrintDto {
  supplierAddress: string | null;
  branchAddress: string | null;
}

export interface ReceiveSheet extends PurchaseReceivePrintDto {
  details: PurchaseReceiveDetailsDto;
}
