import { useQuery } from '@tanstack/react-query';
import { createDocumentList, createDocumentListFrom, type DocumentPage } from '@/kits/documents';
import { unitParams, unitQueryKey, useUnitMutation } from '@/kits/master-data';
import { get, post, type ApiError } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { codeOf, stockKeyOf, withStock } from './calculation';
import {
  APPROVALS,
  BARCODES_MAX,
  STOCK_CHANGE_API,
  STOCK_CHANGES,
  type ApprovalKind,
  type StockChangeKind,
} from './constants';
import { toSaveRequest } from './request';
import type {
  ApprovalFilters,
  ItemDisposeDetailDto,
  ItemDisposeItemDto,
  ItemDisposeRowDto,
  ItemDisposeSaveResultDto,
  ItemDisposeWarehouseStockDto,
  StockChangeFilters,
  StockChangeFormValues,
  StockLine,
  StockSource,
} from './types';

const KEY = 'stock-change';

const listOf = (kind: StockChangeKind) =>
  createDocumentList<ItemDisposeRowDto, undefined, StockChangeFilters>(
    `${KEY}:${kind}`,
    STOCK_CHANGE_API.list,
    { adjustmentTypeId: STOCK_CHANGES[kind].typeId },
  );

const approvalListOf = (approval: ApprovalKind) =>
  createDocumentListFrom<ItemDisposeRowDto, undefined, ApprovalFilters>(
    `${KEY}:${approval}`,
    (bu, { filters, ...query }, signal) =>
      get<DocumentPage<ItemDisposeRowDto, undefined>>(
        STOCK_CHANGE_API.approvalList,
        {
          ...unitParams(bu),
          ...filters,
          ...query,
          adjustmentTypeId: filters.adjustmentTypeId ?? APPROVALS[approval].typeId,
        },
        { signal },
      ),
  );

export const stockChangeLists = {
  itemDispose: listOf('itemDispose'),
  stockAdjustment: listOf('stockAdjustment'),
};

export const approvalLists = {
  itemDisposeApproval: approvalListOf('itemDisposeApproval'),
  stockAdjustmentApproval: approvalListOf('stockAdjustmentApproval'),
};

const fetchDetails = (bu: BusinessUnit, id: number, signal?: AbortSignal) =>
  get<ItemDisposeDetailDto>(STOCK_CHANGE_API.details, { id, ...unitParams(bu) }, { signal });

export function useStockChange(id: number) {
  const bu = useBu();
  return useQuery<ItemDisposeDetailDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) => fetchDetails(bu, id, signal),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useFetchStockChange() {
  const bu = useBu();
  return (id: number) => fetchDetails(bu, id);
}

async function fetchByBarcodes(bu: BusinessUnit, source: StockSource, barcodes: string[]) {
  const parts = Array.from({ length: Math.ceil(barcodes.length / BARCODES_MAX) }, (_, part) =>
    barcodes.slice(part * BARCODES_MAX, (part + 1) * BARCODES_MAX),
  );
  const found = await Promise.all(
    parts.map((Barcodes) =>
      post<ItemDisposeItemDto[]>(STOCK_CHANGE_API.itemsByBarcodes, {
        AccountId: bu.accountId,
        BusinessUnitId: bu.businessUnitId,
        WarehouseId: source.warehouseId,
        AsOfDate: source.asOfDate,
        ExcludeItemDisposeId: source.excludeItemDisposeId,
        AdjustmentTypeId: source.adjustmentTypeId,
        Barcodes,
      }),
    ),
  );
  return found.flat();
}

export function useFetchByBarcodes() {
  const bu = useBu();
  return (source: StockSource, barcodes: string[]) => fetchByBarcodes(bu, source, barcodes);
}

export function useStockLines(lines: StockLine[], source: StockSource) {
  const bu = useBu();
  const stockKey = stockKeyOf(source);
  const stale = lines.filter((line) => line.stockKey !== stockKey).map(codeOf);
  const barcodes = [...new Set(stale.filter(Boolean))];
  const { data, isFetching, error } = useQuery<ItemDisposeItemDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'stock', source, barcodes),
    queryFn: () => fetchByBarcodes(bu, source, barcodes),
    enabled: !!source.warehouseId && !!source.asOfDate && barcodes.length > 0,
    gcTime: 0,
  });
  const resolve = (items: StockLine[]) => withStock(items, stockKey, data);
  return { lines: resolve(lines), resolve, isFetching, error };
}

export function useWarehouseStock(branchId?: number, itemId?: number) {
  const bu = useBu();
  return useQuery<ItemDisposeWarehouseStockDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'warehouses', branchId, itemId),
    queryFn: ({ signal }) =>
      get<ItemDisposeWarehouseStockDto[]>(
        STOCK_CHANGE_API.itemStock,
        { ...unitParams(bu), branchId, itemId },
        { signal },
      ),
    enabled: !!branchId && !!itemId,
  });
}

export interface SaveStockChangeInput {
  kind: StockChangeKind;
  id: number;
  isDraft: boolean;
  values: StockChangeFormValues;
}

export const useSaveStockChange = () =>
  useUnitMutation((bu, { kind, values, ...options }: SaveStockChangeInput) =>
    post<ItemDisposeSaveResultDto>(STOCK_CHANGE_API.save, toSaveRequest(bu, kind, values, options)),
  );

const useStockChangeAction = (url: string) =>
  useUnitMutation((bu, { id, comment = null }: { id: number; comment?: string | null }) =>
    post<ItemDisposeSaveResultDto>(url, {
      AccountId: bu.accountId,
      BusinessUnitId: bu.businessUnitId,
      ItemDisposeId: id,
      Comment: comment,
    }),
  );

export const useDeleteStockChange = () => useStockChangeAction(STOCK_CHANGE_API.remove);
export const useReviewStockChange = () => useStockChangeAction(STOCK_CHANGE_API.review);
export const useApproveStockChange = () => useStockChangeAction(STOCK_CHANGE_API.approve);
export const useRejectStockChange = () => useStockChangeAction(STOCK_CHANGE_API.reject);
