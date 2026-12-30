import dayjs from 'dayjs';
import { roundAmount } from '@/kits/documents';
import type { BusinessUnit } from '@/shared/session';
import { API_DATE_FORMAT } from '@/shared/utils';
import { availableOf } from './calculation';
import { kindOf, LIST_MONTHS, STOCK_CHANGES, type StockChangeKind } from './constants';
import type {
  ApprovalFilters,
  ItemDisposeDetailDto,
  ItemDisposeItemDto,
  ItemDisposeSaveDto,
  StockChangeFilters,
  StockChangeFormValues,
  StockLine,
} from './types';

export const defaultFilters = (): StockChangeFilters => ({
  status: null,
  branchId: null,
  warehouseId: null,
  fromDate: dayjs().subtract(LIST_MONTHS, 'month').format(API_DATE_FORMAT),
  toDate: dayjs().format(API_DATE_FORMAT),
});

export const APPROVAL_FILTERS: ApprovalFilters = {
  adjustmentTypeId: null,
  status: null,
  branchId: null,
  warehouseId: null,
  fromDate: null,
  toDate: null,
};

export const newStockChange = (): StockChangeFormValues => ({
  TransactionDate: dayjs().format(API_DATE_FORMAT),
  Items: [],
});

export function toStockLine(
  kind: StockChangeKind,
  item: ItemDisposeItemDto,
  stockKey: string,
  qty?: number,
): StockLine {
  if (qty || kind === 'stockAdjustment') return { ...item, Qty: qty ?? null, stockKey };
  const start = Math.min(1, Math.max(0, availableOf(kind, item)));
  return { ...item, Qty: item.IsNoDecimalQty ? Math.floor(start) : start, stockKey };
}

export const toStockChangeForm = ({
  Header,
  Items,
}: ItemDisposeDetailDto): StockChangeFormValues => ({
  TransactionDate: dayjs(Header.TransactionDate).format(API_DATE_FORMAT),
  BranchId: Header.BranchId,
  WarehouseId: Header.WarehouseId,
  Remarks: Header.Remarks ?? undefined,
  Items: Items.map((line) => ({
    ...line,
    Qty: kindOf(Header.AdjustmentTypeId) === 'stockAdjustment' ? line.PhysicalQty : line.DisposeQty,
  })),
});

export const toSaveRequest = (
  bu: BusinessUnit,
  kind: StockChangeKind,
  values: StockChangeFormValues,
  { id, isDraft }: { id: number; isDraft: boolean },
): ItemDisposeSaveDto => ({
  AccountId: bu.accountId,
  BusinessUnitId: bu.businessUnitId,
  ItemDisposeId: id,
  AdjustmentTypeId: STOCK_CHANGES[kind].typeId,
  SaveAs: isDraft ? 'Draft' : 'Pending',
  TransactionDate: values.TransactionDate,
  BranchId: values.BranchId ?? 0,
  WarehouseId: values.WarehouseId ?? 0,
  Remarks: values.Remarks?.trim() || null,
  Items: values.Items.map((line) => ({ ItemId: line.ItemId, Qty: roundAmount(line.Qty) })),
});
