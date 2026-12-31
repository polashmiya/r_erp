import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { appConfig } from '@/config/app.config';
import { LOOKUP_API } from '@/kits/lookups';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { ApiError, get, getFile } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { formatDate } from '@/shared/utils';
import { ALL_ROWS, ANALYSIS_API, CLASS_FILTERS } from './constants';
import { toInvoices } from './invoices';
import { toAnalysisRequest } from './request';
import type {
  AnalysisPaging,
  AnalysisReport,
  AnalysisRow,
  AnalysisValues,
  FilterKey,
} from './types';

export async function fetchAnalysis(
  bu: BusinessUnit,
  report: AnalysisReport,
  values: AnalysisValues,
  paging: AnalysisPaging,
  signal?: AbortSignal,
) {
  const { mode } = values;
  const ledger = mode === 'details' ? report.ledger : undefined;
  const source = mode === 'months' || mode === 'movement' ? report[mode] : (ledger ?? report);
  const asked = mode === 'invoices' ? { page: 1, pageSize: ALL_ROWS } : paging;
  const load = async (part: AnalysisValues) => {
    const params = { ...unitParams(bu), ...toAnalysisRequest(report, part, asked) };
    const options = { signal, timeout: appConfig.reportTimeout };
    return (await get<AnalysisRow[] | null>(source!.url, params, options)) ?? [];
  };
  const rows: AnalysisRow[] = [];
  const { filter, isOneByOne } = report.required ?? {};
  const parts = filter && isOneByOne ? values[filter]?.map((id) => ({ [filter]: [id] })) : [{}];
  for (const part of parts ?? []) rows.push(...(await load({ ...values, ...part })));
  const [first] = rows;
  if (first?.ErrorMessage) throw new ApiError(String(first.ErrorMessage));
  const lines = report.itemsOf && mode === 'details' ? rows.flatMap(report.itemsOf) : rows;
  const shown = lines.map((row) => report.toRow?.(row, values) ?? row);
  if (mode === 'invoices' || ledger) {
    const whole = ledger ? shown : toInvoices(report.invoices!, shown);
    const start = (paging.page - 1) * paging.pageSize;
    return { rows: whole.slice(start, start + paging.pageSize), total: whole.length };
  }
  return {
    rows: shown,
    total: Math.max(Number(first?.TotalRecords ?? first?.TotalCount ?? 0), rows.length),
  };
}

export type AnalysisPage = Awaited<ReturnType<typeof fetchAnalysis>>;

export function useAnalysis(
  report: AnalysisReport,
  run: { id?: number; values: AnalysisValues } | undefined,
  paging: AnalysisPaging,
) {
  const bu = useBu();
  return useQuery<AnalysisPage, ApiError>({
    queryKey: unitQueryKey(bu, 'report', report.key, run, paging),
    queryFn: ({ signal }) => fetchAnalysis(bu, report, run!.values, paging, signal),
    enabled: !!run,
    placeholderData: (last, query) => (query?.queryKey.includes(run) ? last : undefined),
    gcTime: 0,
  });
}

interface FilterOptionDto {
  Value?: number;
  Label?: string;
  Code?: string | null;
  StartDate?: string | null;
  EndDate?: string | null;
  BranchID?: number;
  BranchName?: string;
  WarehouseID?: number;
  WarehouseName?: string;
}

type Chosen = Partial<Record<FilterKey, number[]>>;

function optionSource(report: AnalysisReport, key: FilterKey, chosen: Chosen) {
  const ids = (filter: FilterKey) => chosen[filter]?.join(',') ?? '';
  const branchId = chosen.branchIds?.length === 1 ? chosen.branchIds[0] : 0;
  switch (key) {
    case 'branchIds':
      return { url: LOOKUP_API.branches };
    case 'warehouseIds':
      return { url: LOOKUP_API.warehouses, params: { branchIds: ids('branchIds') || 0 } };
    case 'departmentIds':
      return { url: LOOKUP_API.departments };
    case 'categoryIds':
      return { url: LOOKUP_API.categories, params: { departmentIds: ids('departmentIds') } };
    case 'subCategoryIds':
      return { url: LOOKUP_API.subCategories, params: { categoryIds: ids('categoryIds') } };
    case 'minorCategoryIds':
      return {
        url: LOOKUP_API.minorCategories,
        params: { subCategoryIds: ids('subCategoryIds') },
      };
    case 'supplierIds':
      return { url: ANALYSIS_API.suppliers, params: { branchId }, isSearched: true };
    case 'userIds':
      return { url: report.users!, params: { branchId }, isSearched: true };
    case 'counterIds':
      return { url: ANALYSIS_API.counters, params: { branchIds: ids('branchIds') || 0 } };
    case 'paymentMethodIds':
      return { url: ANALYSIS_API.paymentMethods };
    case 'transactionTypeIds':
      return { url: ANALYSIS_API.transactionTypes };
    case 'customerGroupIds':
      return { url: ANALYSIS_API.customerGroups };
    case 'customerIds':
      return { url: ANALYSIS_API.customers, params: { branchId }, isSearched: true };
    case 'documentIds': {
      const { url, within = ['supplierIds'] } = report.documents!;
      return {
        url,
        params: { branchId, ...Object.fromEntries(within.map((filter) => [filter, ids(filter)])) },
        isSearched: true,
      };
    }
    case 'itemIds':
      return {
        url: ANALYSIS_API.items,
        params: {
          supplierIds: ids('supplierIds'),
          ...Object.fromEntries(CLASS_FILTERS.map((filter) => [filter, ids(filter)])),
        },
        isSearched: true,
      };
  }
}

export function useFilterOptions(
  report: AnalysisReport,
  key: FilterKey,
  chosen: Chosen,
  term: string,
) {
  const bu = useBu();
  const { url, params, isSearched = false } = optionSource(report, key, chosen);
  const search = isSearched ? { search: term } : undefined;
  const { data, isFetching, error } = useQuery({
    queryKey: unitQueryKey(bu, 'report', 'options', url, params, search),
    queryFn: async ({ signal }) => {
      const rows = await get<FilterOptionDto[]>(
        url,
        { ...unitParams(bu), ...params, ...search },
        { signal },
      );
      return rows.map((row) => ({
        value: (row.Value ?? row.BranchID ?? row.WarehouseID)!,
        label: (row.Label ?? row.BranchName ?? row.WarehouseName ?? '').trim(),
        detail: isSearched
          ? [
              row.Code?.trim(),
              row.EndDate && `${formatDate(row.StartDate)} – ${formatDate(row.EndDate)}`,
            ]
              .filter(Boolean)
              .join(' · ')
          : undefined,
        date: row.StartDate,
        until: row.EndDate,
      }));
    },
    placeholderData: keepPreviousData,
  });
  return { options: data, isSearched, isFetching, error };
}

export interface ItemStockDto {
  BranchName: string;
  WarehouseID: number;
  WarehouseName: string;
  SalePrice: number;
  CurrentStock: number;
}

export function useItemStock(itemId?: number) {
  const bu = useBu();
  return useQuery<ItemStockDto[], ApiError>({
    queryKey: unitQueryKey(bu, 'report', 'item-stock', itemId),
    queryFn: ({ signal }) =>
      get<ItemStockDto[]>(ANALYSIS_API.itemStock, { ...unitParams(bu), itemId }, { signal }),
    enabled: !!itemId,
    gcTime: 0,
  });
}

export interface BarcodeItemDto {
  ItemId: number;
  ItemName: string;
  BarCode: string;
  IsExist: boolean;
}

export function useFindBarcodes() {
  const bu = useBu();
  return (barcodes: string[]) =>
    get<BarcodeItemDto[]>(ANALYSIS_API.itemsByBarcode, {
      ...unitParams(bu),
      barCodes: barcodes.join(','),
    });
}

export function useFetchReceipt() {
  const bu = useBu();
  return (invoiceNo: string, isDuplicate: boolean) =>
    getFile(isDuplicate ? ANALYSIS_API.receiptDuplicate : ANALYSIS_API.receipt, {
      ...unitParams(bu),
      invoiceNo,
    });
}
