import { textOrNull } from '@/modules/system-setup/supplier-profile/request';
import type { BusinessUnit } from '@/shared/session';
import type { ItemDto, ItemFormValues, ItemManagerDto, ItemRequestDto, PriceValues } from './types';

const PRICE_DECIMALS = 2;

export const NEW_ITEM: ItemFormValues = {
  ItemName: '',
  BarCode: '',
  IsAutoBarcode: false,
  Notes: '',
  IsActive: true,
  image: [],
  priceBase: 'sale',
  priceUnit: 'percent',
  allowDecimal: true,
  IsVatInclusive: false,
  IsVatRebatable: false,
  SalesSetup: 'none',
  IsSaleAble: true,
  IsPurchase: true,
  IsChildItem: false,
  files: [],
};

export const toItemValues = (row: ItemDto): ItemFormValues => ({
  ...NEW_ITEM,
  ItemName: row.ItemName,
  BarCode: row.BarCode,
  IsAutoBarcode: row.IsAutoBarcode,
  Notes: row.Notes ?? '',
  IsActive: row.IsActive,
  image: row.ImageSource
    ? [{ uid: row.ImageSource, name: row.ItemName, url: row.ImageSource }]
    : [],
  ItemTypeId: row.ItemTypeId || undefined,
  DepartmentId: row.DepartmentId || undefined,
  CategoryId: row.CategoryId || undefined,
  SubCategoryId: row.SubCategoryId || undefined,
  MinorCategoryId: row.MinorCategoryId || undefined,
  SupplierId: row.SupplierId || undefined,
  UomId: row.UomId || undefined,
  AltUomId: row.AltUomId || undefined,
  AltUomConversionQty: row.AltUomConversionQty,
  allowDecimal: !row.IsNoDecimalQty,
  CostPrice: row.CostPrice,
  SalesPrice: row.SalesPrice,
  IsVatInclusive: row.IsVatInclusive,
  IsVatRebatable: row.IsVatRebatable,
  PurchaseSupplyTypeId: row.PurchaseSupplyTypeId || undefined,
  PurchaseVatId: row.PurchaseVatId || undefined,
  SalesSupplyTypeId: row.SalesSupplyTypeId || undefined,
  SalesVatId: row.SalesVatId || undefined,
  SalesSetup: row.SalesSetup,
  IsSaleAble: row.IsSaleAble,
  IsPurchase: row.IsPurchase,
  IsChildItem: row.IsChildItem,
  masterItem: row.MasterItemId ? String(row.MasterItemId) : undefined,
});

export const toItemCopy = (row: ItemDto): ItemFormValues => ({
  ...toItemValues(row),
  BarCode: '',
  IsAutoBarcode: false,
  IsActive: true,
  image: [],
});

export const toItemRequest = (bu: BusinessUnit, values: ItemFormValues): ItemRequestDto => ({
  AccountId: bu.accountId,
  BusinessUnitId: bu.businessUnitId,
  ItemName: values.ItemName.trim(),
  BarCode: textOrNull(values.BarCode),
  IsAutoBarcode: values.IsAutoBarcode,
  Notes: textOrNull(values.Notes),
  IsActive: values.IsActive,
  ItemTypeId: values.ItemTypeId ?? 0,
  DepartmentId: values.DepartmentId ?? 0,
  CategoryId: values.CategoryId ?? 0,
  SubCategoryId: values.SubCategoryId ?? 0,
  MinorCategoryId: values.MinorCategoryId ?? 0,
  SupplierId: values.SupplierId ?? null,
  UomId: values.UomId ?? 0,
  AltUomId: values.AltUomId ?? null,
  AltUomConversionQty: values.AltUomId ? (values.AltUomConversionQty ?? null) : null,
  IsNoDecimalQty: !values.allowDecimal,
  CostPrice: values.CostPrice ?? null,
  SalesPrice: values.SalesPrice ?? null,
  IsVatInclusive: values.IsVatInclusive,
  IsVatRebatable: values.IsVatRebatable,
  PurchaseSupplyTypeId: values.PurchaseSupplyTypeId ?? null,
  PurchaseVatId: values.PurchaseVatId ?? null,
  SalesSupplyTypeId: values.SalesSupplyTypeId ?? null,
  SalesVatId: values.SalesVatId ?? null,
  SalesSetup: values.SalesSetup,
  IsSaleAble: values.IsSaleAble,
  IsPurchase: values.IsPurchase,
  IsChildItem: values.IsChildItem,
  MasterItemId: values.IsChildItem && values.masterItem ? Number(values.masterItem) : null,
});

export function calculatePrice(
  values: PriceValues,
): Partial<Pick<PriceValues, 'CostPrice' | 'SalesPrice'>> {
  const { priceBase, priceUnit, priceChange, CostPrice, SalesPrice } = values;
  const onCost = priceBase === 'cost';
  const from = onCost ? CostPrice : SalesPrice;
  if (priceChange == null || from == null) return {};
  const change = priceUnit === 'percent' ? (from * priceChange) / 100 : priceChange;
  const price = Number((onCost ? from + change : from - change).toFixed(PRICE_DECIMALS));
  return onCost ? { SalesPrice: price } : { CostPrice: price };
}

export function profitOf(cost = 0, sales = 0) {
  const profit = sales - cost;
  return {
    profit,
    grossProfit: sales > 0 ? (profit / sales) * 100 : 0,
    markup: cost > 0 ? (profit / cost) * 100 : 0,
  };
}

export const managerCode = (row?: ItemManagerDto) =>
  row?.MetalProfileCode ?? row?.DesignCode ?? undefined;
