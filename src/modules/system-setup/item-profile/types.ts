import type { UploadFile } from 'antd';
import type { PRICE_BASES, PRICE_UNITS, SALES_SETUPS } from './constants';

export type SalesSetup = (typeof SALES_SETUPS)[number];

export interface ItemManagerDto {
  MetalProfileId: number | null;
  MetalProfileCode: string | null;
  IsMetalManaged: boolean;
  DesignId: number | null;
  DesignCode: string | null;
  IsDesignManaged: boolean;
}

export interface ItemListDto extends ItemManagerDto {
  ItemId: number;
  ItemCode: string;
  BarCode: string;
  ItemName: string;
  IsActive: boolean;
  ImageSource: string | null;
  ItemTypeId: number;
  ItemTypeName: string;
  SupplierId: number | null;
  SupplierName: string;
  DepartmentName: string;
  CategoryName: string;
  SubCategoryName: string;
  MinorCategoryName: string;
  UomName: string;
  CurrentStock: number;
  SalesPrice: number;
  LastCostPrice: number;
  AverageCostPrice: number;
  SalesVatPercentage: number;
  IsChildItem: boolean;
  MasterItemId: number | null;
  MetalName: string | null;
}

export interface ItemDto extends ItemManagerDto {
  ItemId: number;
  ItemCode: string;
  BarCode: string;
  IsAutoBarcode: boolean;
  BarCodeSerial: number;
  ItemName: string;
  Notes: string | null;
  HsCode: string;
  IsActive: boolean;
  ImageSource: string | null;
  ItemTypeId: number;
  ItemTypeName: string;
  DepartmentId: number;
  DepartmentName: string;
  CategoryId: number;
  CategoryName: string;
  SubCategoryId: number;
  SubCategoryName: string;
  MinorCategoryId: number;
  MinorCategoryName: string;
  SupplierId: number | null;
  SupplierName: string;
  UomId: number;
  UomName: string;
  AltUomId: number | null;
  AltUomName: string | null;
  AltUomConversionQty: number | null;
  IsNoDecimalQty: boolean;
  CostPrice: number;
  LastCostPrice: number;
  AverageCostPrice: number;
  SalesPrice: number;
  ProfitPerUnit: number;
  GrossProfitPercent: number;
  MarkupPercent: number;
  IsVatInclusive: boolean;
  IsVatRebatable: boolean;
  PurchaseSupplyTypeId: number;
  PurchaseSupplyTypeName: string;
  PurchaseVatId: number | null;
  PurchaseVatName: string;
  PurchaseVatPercentage: number;
  SalesSupplyTypeId: number;
  SalesSupplyTypeName: string;
  SalesVatId: number | null;
  SalesVatName: string;
  SalesVatPercentage: number;
  SdPercentage: number;
  SalesSetup: SalesSetup;
  IsNegativeSales: boolean;
  IsMultipleSalesPrice: boolean;
  IsSaleAble: boolean;
  IsPurchase: boolean;
  IsChildItem: boolean;
  MasterItemId: number | null;
  MasterItemName: string | null;
  MasterItemCode: string | null;
  ChildItemCount: number;
  MetalProfileName: string | null;
  MetalName: string | null;
  DesignName: string | null;
  CurrentStock: number;
  AccountId: number;
  BusinessUnitId: number;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedById: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface ItemRequestDto {
  AccountId: number;
  BusinessUnitId: number;
  ItemName: string;
  BarCode: string | null;
  IsAutoBarcode: boolean;
  Notes: string | null;
  IsActive: boolean;
  ItemTypeId: number;
  DepartmentId: number;
  CategoryId: number;
  SubCategoryId: number;
  MinorCategoryId: number;
  SupplierId: number | null;
  UomId: number;
  AltUomId: number | null;
  AltUomConversionQty: number | null;
  IsNoDecimalQty: boolean;
  CostPrice: number | null;
  SalesPrice: number | null;
  IsVatInclusive: boolean;
  IsVatRebatable: boolean;
  PurchaseSupplyTypeId: number | null;
  PurchaseVatId: number | null;
  SalesSupplyTypeId: number | null;
  SalesVatId: number | null;
  SalesSetup: SalesSetup;
  IsSaleAble: boolean;
  IsPurchase: boolean;
  IsChildItem: boolean;
  MasterItemId: number | null;
}

export interface PriceValues {
  CostPrice?: number | null;
  SalesPrice?: number | null;
  priceBase: (typeof PRICE_BASES)[number];
  priceUnit: (typeof PRICE_UNITS)[number];
  priceChange?: number | null;
}

export interface ItemFormValues extends PriceValues {
  ItemName: string;
  BarCode: string;
  IsAutoBarcode: boolean;
  Notes: string;
  IsActive: boolean;
  image: UploadFile[];
  ItemTypeId?: number;
  DepartmentId?: number;
  CategoryId?: number;
  SubCategoryId?: number;
  MinorCategoryId?: number;
  SupplierId?: number;
  UomId?: number;
  AltUomId?: number;
  AltUomConversionQty?: number | null;
  allowDecimal: boolean;
  IsVatInclusive: boolean;
  IsVatRebatable: boolean;
  PurchaseSupplyTypeId?: number;
  PurchaseVatId?: number;
  SalesSupplyTypeId?: number;
  SalesVatId?: number;
  SalesSetup: SalesSetup;
  IsSaleAble: boolean;
  IsPurchase: boolean;
  IsChildItem: boolean;
  masterItem?: string;
  files: UploadFile[];
}

export interface ItemStatsDto {
  TotalItems: number;
  ActiveItems: number;
  InactiveItems: number;
  OutOfStockItems: number;
  AverageGrossProfitPercent: number;
}

export interface ItemWarehouseStockDto {
  WarehouseId: number;
  WarehouseName: string;
  WarehouseCode: string;
  BranchId: number;
  BranchName: string;
  OpeningStock: number;
  CurrentStock: number;
}

export type ItemFilters = Record<
  | 'itemTypeIds'
  | 'departmentIds'
  | 'categoryIds'
  | 'subCategoryIds'
  | 'minorCategoryIds'
  | 'supplierIds'
  | 'stock'
  | 'stockFrom'
  | 'stockTo'
  | 'sortKey'
  | 'sortDir',
  string | null
>;
