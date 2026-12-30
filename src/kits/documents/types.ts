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
  ItemCode?: string | null;
  BarCode?: string | null;
  Barcode?: string | null;
}

export interface ItemSource<Item> {
  url: string;
  params?: object;
  supplierId?: number;
  detailOf: (item: Item) => string;
  blockedText?: (item: Item) => string | undefined;
  noQty?: boolean;
}

export interface ItemPick<Item> {
  item: Item;
  qty?: number;
}

export interface PurchasableItem extends SearchedItem {
  ItemCode: string | null;
  BarCode: string | null;
  UomName: string | null;
  WarehouseStock: number;
}

export interface ItemClasses {
  departmentIds?: string | null;
  categoryIds?: string | null;
  subCategoryIds?: string | null;
  minorCategoryIds?: string | null;
}

export interface SavedLocation {
  BranchId: number;
  BranchName: string;
  WarehouseId: number;
  WarehouseName: string;
}
