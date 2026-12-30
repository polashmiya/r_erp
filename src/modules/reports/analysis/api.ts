import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { LOOKUP_API } from '@/kits/lookups';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { ApiError, get } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { ANALYSIS_API, CLASS_FILTERS } from './constants';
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
  const params = { ...unitParams(bu), ...toAnalysisRequest(report, values, paging) };
  const { mode } = values;
  const source = mode === 'months' || mode === 'movement' ? report[mode] : report;
  const rows = (await get<AnalysisRow[] | null>(source!.url, params, { signal })) ?? [];
  const [first] = rows;
  if (first?.ErrorMessage) throw new ApiError(String(first.ErrorMessage));
  return { rows, total: Number(first?.TotalRecords ?? rows.length) };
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
    case 'documentIds':
      return {
        url: report.documents.url,
        params: { branchId, supplierIds: ids('supplierIds') },
        isSearched: true,
      };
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
        detail: isSearched ? row.Code?.trim() : undefined,
        date: row.StartDate,
      }));
    },
    placeholderData: keepPreviousData,
  });
  return { options: data, isSearched, isFetching, error };
}
