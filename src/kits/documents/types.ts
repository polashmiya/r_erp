import type { VAT_MODES } from './constants';

export type VatMode = (typeof VAT_MODES)[number];

export interface SupplierDto {
  SupplierId: number;
  SupplierCode: string | null;
  SupplierName: string;
  MobileNo: string | null;
  PaymentTypeId: number | null;
  PaymentDays: number | null;
}

export interface SearchedItem {
  ItemId: number;
  ItemName: string;
}

export interface PurchasableItem extends SearchedItem {
  ItemCode: string | null;
  BarCode: string | null;
  UomName: string | null;
  WarehouseStock: number;
}

export interface ItemClasses {
  departmentIds?: number;
  categoryIds?: number;
  subCategoryIds?: number;
  minorCategoryIds?: number;
}

export interface SavedLocation {
  BranchId: number;
  BranchName: string;
  WarehouseId: number;
  WarehouseName: string;
}
