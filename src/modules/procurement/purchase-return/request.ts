import dayjs from 'dayjs';
import { roundAmount as round } from '@/kits/documents';
import type { BusinessUnit } from '@/shared/session';
import { API_DATE_FORMAT } from '@/shared/utils';
import { isReturned } from './calculation';
import { WITH_GRN_TYPE_ID } from './constants';
import type {
  ApprovalFilters,
  GrnLine,
  ItemLine,
  PurchaseReturnDetailsDto,
  PurchaseReturnHeaderDto,
  PurchaseReturnLineDto,
  PurchaseReturnRequestDto,
  ReturnFilters,
  ReturnFormValues,
  ReturnItemDto,
  ReturnType,
} from './types';

export const APPROVAL_FILTERS: ApprovalFilters = {
  returnType: null,
  branchId: null,
  warehouseId: null,
  supplierId: null,
  fromDate: null,
  toDate: null,
};

export const defaultFilters = (): ReturnFilters => ({
  ...APPROVAL_FILTERS,
  status: null,
  fromDate: dayjs().subtract(1, 'month').format(API_DATE_FORMAT),
  toDate: dayjs().format(API_DATE_FORMAT),
});

export const isWithGrn = (header: Pick<PurchaseReturnHeaderDto, 'ReturnTypeId'>) =>
  header.ReturnTypeId === WITH_GRN_TYPE_ID;

export const typeOf = (header: Pick<PurchaseReturnHeaderDto, 'ReturnTypeId'>): ReturnType =>
  isWithGrn(header) ? 'WithRef' : 'WithoutRef';

export const newReturn = (): ReturnFormValues => ({
  TransactionDate: dayjs().format(API_DATE_FORMAT),
  VatMode: 0,
  GrnLines: [],
  ItemLines: [],
});

export const toItemLine = (item: ReturnItemDto): ItemLine => ({
  ItemId: item.ItemId,
  ItemName: item.ItemName,
  ItemCode: item.ItemCode || item.BarCode,
  UomName: item.UomName,
  Stock: item.WarehouseStock,
  WholeQty: item.IsNoDecimalQty,
  LastCost: item.LastSupplierCost,
  SalePrice: item.SalesPrice,
  Qty: item.IsNoDecimalQty ? 1 : Math.min(1, item.WarehouseStock),
  CostPrice: item.LastSupplierCost || item.LastCostPrice || null,
  VatPercent: item.PurchaseVatPercentage,
});

const savedGrnLine = (line: PurchaseReturnLineDto): GrnLine => ({
  PurchaseReceiveId: line.PurchaseReceiveId ?? 0,
  GrnCode: line.GrnCode ?? '',
  GrnDate: line.GrnDate ?? '',
  GrnVatMode: line.GrnVatMode ?? 0,
  ItemId: line.ItemId,
  ItemCode: line.ItemCode,
  Barcode: line.Barcode,
  ItemName: line.ItemName,
  UomName: line.UomName,
  IsFree: line.IsFree,
  ReceivedQty: line.GrnReceivedQty ?? 0,
  ReturnableQty: line.GrnReturnableQty ?? 0,
  CurrentStock: line.CurrentStock,
  PendingReturnQty: 0,
  MaxReturnQty: Math.min(line.GrnReturnableQty ?? 0, line.CurrentStock),
  CostPrice: line.CostPrice,
  SalePrice: line.SalePrice,
  GrnLineDiscount: line.GrnLineDiscount ?? 0,
  GrnLineVat: line.GrnLineVat ?? 0,
  GrnLineOtherCost: line.GrnLineOtherCost ?? 0,
  Qty: line.Qty,
});

const savedItemLine = (line: PurchaseReturnLineDto): ItemLine => ({
  ItemId: line.ItemId,
  ItemName: line.ItemName,
  ItemCode: line.ItemCode || line.Barcode,
  UomName: line.UomName,
  Stock: line.CurrentStock,
  WholeQty: false,
  LastCost: 0,
  SalePrice: line.SalePrice,
  Qty: line.Qty,
  CostPrice: line.CostPrice,
  VatPercent: line.VatPercent,
});

export const toReturnForm = ({ Header, Items }: PurchaseReturnDetailsDto): ReturnFormValues => ({
  TransactionDate: dayjs(Header.TransactionDate).format(API_DATE_FORMAT),
  BranchId: Header.BranchId,
  WarehouseId: Header.WarehouseId,
  SupplierId: Header.SupplierId,
  VatMode: Header.VatMode,
  ReturnReason: Header.ReturnReason ?? undefined,
  Remarks: Header.Remarks ?? undefined,
  GrnLines: isWithGrn(Header) ? Items.map(savedGrnLine) : [],
  ItemLines: isWithGrn(Header) ? [] : Items.map(savedItemLine),
});

const textOrNull = (text?: string) => text?.trim() || null;

export const toReturnRequest = (
  bu: BusinessUnit,
  values: ReturnFormValues,
  withGrn: boolean,
  saved?: PurchaseReturnHeaderDto,
): PurchaseReturnRequestDto => ({
  AccountId: bu.accountId,
  BusinessUnitId: bu.businessUnitId,
  PurchaseReturnId: saved?.PurchaseReturnId ?? 0,
  ReturnType: withGrn ? 'WithRef' : 'WithoutRef',
  TransactionDate: values.TransactionDate,
  BranchId: values.BranchId ?? 0,
  WarehouseId: values.WarehouseId ?? 0,
  SupplierId: values.SupplierId ?? 0,
  VatMode: withGrn ? null : values.VatMode,
  ReturnReason: textOrNull(values.ReturnReason),
  Remarks: textOrNull(values.Remarks),
  ChallanNo: saved?.ChallanNo ?? null,
  VehicleInfo: saved?.VehicleInfo ?? null,
  StrAttachmentId: saved?.StrAttachmentId ?? null,
  Items: withGrn
    ? values.GrnLines.filter(isReturned).map((line) => ({
        PurchaseReceiveId: line.PurchaseReceiveId,
        ItemId: line.ItemId,
        IsFree: line.IsFree,
        Qty: round(line.Qty),
      }))
    : values.ItemLines.map((line) => ({
        ItemId: line.ItemId,
        IsFree: false,
        Qty: round(line.Qty),
        CostPrice: round(line.CostPrice),
        VatPercent: round(line.VatPercent),
      })),
});
