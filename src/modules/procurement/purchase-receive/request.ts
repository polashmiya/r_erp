import dayjs from 'dayjs';
import { roundAmount as round, type VatMode } from '@/kits/documents';
import type { BusinessUnit } from '@/shared/session';
import { API_DATE_FORMAT } from '@/shared/utils';
import type {
  PurchaseItemDto,
  PurchaseReceiveDetailsDto,
  PurchaseReceiveRequestDto,
  ReceiveFilters,
  ReceiveFormValues,
  ReceiveLine,
} from './types';

export const defaultFilters = (): ReceiveFilters => ({
  status: null,
  branchId: null,
  warehouseId: null,
  supplierId: null,
  fromDate: dayjs().subtract(1, 'month').format(API_DATE_FORMAT),
  toDate: dayjs().format(API_DATE_FORMAT),
});

export const newReceive = (): ReceiveFormValues => ({
  TransactionDate: dayjs().format(API_DATE_FORMAT),
  VatMode: 0,
  Items: [],
});

export const toLine = (item: PurchaseItemDto, vatMode: VatMode): ReceiveLine => ({
  ItemId: item.ItemId,
  ItemName: item.ItemName,
  ItemCode: item.ItemCode || item.BarCode,
  UomName: item.UomName,
  Stock: item.WarehouseStock,
  WholeQty: item.IsNoDecimalQty,
  DefaultVat: item.PurchaseVatPercentage,
  Qty: 1,
  CostPrice: item.LastCostPrice,
  SalePrice: item.SalesPrice,
  DiscountType: 'Percent',
  DiscountValue: 0,
  VatType: 'Percent',
  VatValue: vatMode ? item.PurchaseVatPercentage : 0,
  OtherCostType: 'Amount',
  OtherCostValue: 0,
  FreeItems: [],
});

export const toReceiveForm = ({ Header, Items }: PurchaseReceiveDetailsDto): ReceiveFormValues => ({
  TransactionDate: dayjs(Header.TransactionDate).format(API_DATE_FORMAT),
  BranchId: Header.BranchId,
  WarehouseId: Header.WarehouseId,
  SupplierId: Header.SupplierId,
  ChallanNo: Header.ChallanNo ?? undefined,
  SupplierInvoiceNo: Header.SupplierInvoiceNo ?? undefined,
  PaymentTypeId: Header.PaymentTypeId ?? undefined,
  PaymentDays: Header.PaymentDays || null,
  VatMode: Header.VatMode,
  Remarks: Header.Remarks ?? undefined,
  Items: Items.map((item) => ({
    ItemId: item.ItemId,
    ItemName: item.ItemName,
    ItemCode: item.ItemCode || item.Barcode,
    UomName: item.UomName,
    Stock: item.CurrentWarehouseStock,
    WholeQty: false,
    DefaultVat: 0,
    Qty: item.Qty,
    CostPrice: item.CostPrice,
    SalePrice: item.SalePrice,
    DiscountType: item.DiscountType ?? 'Percent',
    DiscountValue: item.DiscountValue,
    VatType: item.VatType ?? 'Percent',
    VatValue: item.VatValue,
    OtherCostType: item.OtherCostType ?? 'Amount',
    OtherCostValue: item.OtherCostValue,
    FreeItems: item.FreeItems.map(({ ItemId, ItemName, ItemCode, UomName, Qty }) => ({
      ItemId,
      ItemName,
      ItemCode,
      UomName,
      Qty,
    })),
  })),
});

const textOrNull = (text?: string) => text?.trim() || null;

export const toReceiveRequest = (
  bu: BusinessUnit,
  id: number,
  values: ReceiveFormValues,
  needsPaymentDays: boolean,
): PurchaseReceiveRequestDto => ({
  AccountId: bu.accountId,
  BusinessUnitId: bu.businessUnitId,
  PurchaseReceiveId: id,
  TransactionDate: values.TransactionDate,
  BranchId: values.BranchId ?? 0,
  WarehouseId: values.WarehouseId ?? 0,
  SupplierId: values.SupplierId ?? 0,
  ChallanNo: textOrNull(values.ChallanNo),
  SupplierInvoiceNo: textOrNull(values.SupplierInvoiceNo),
  PaymentTypeId: values.PaymentTypeId ?? null,
  PaymentDays: needsPaymentDays ? (values.PaymentDays ?? null) : null,
  VatMode: values.VatMode,
  Remarks: textOrNull(values.Remarks),
  Items: values.Items.map((line) => ({
    ItemId: line.ItemId,
    Qty: round(line.Qty),
    CostPrice: round(line.CostPrice),
    SalePrice: round(line.SalePrice),
    DiscountType: line.DiscountType,
    DiscountValue: round(line.DiscountValue),
    VatType: values.VatMode ? line.VatType : null,
    VatValue: values.VatMode ? round(line.VatValue) : null,
    OtherCostType: line.OtherCostType,
    OtherCostValue: round(line.OtherCostValue),
    FreeItems: line.FreeItems.map((free) => ({ ItemId: free.ItemId, Qty: round(free.Qty) })),
  })),
});
