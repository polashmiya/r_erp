import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { createPagedCrud, unitParams, unitQueryKey, type ServerQuery } from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { SUB_CATEGORY_API, SUB_CATEGORY_OPTIONS_SIZE } from './constants';
import type {
  SubCategoryDto,
  SubCategoryFormValues,
  SubCategoryRequestDto,
  SubCategoryStatsDto,
} from './types';

export function toSubCategoryRequest(
  bu: BusinessUnit,
  row: SubCategoryDto | undefined,
  values: SubCategoryFormValues,
): SubCategoryRequestDto {
  return {
    AccountID: bu.accountId,
    BusinessUnitID: bu.businessUnitId,
    CategoryID: values.CategoryID,
    SubCategoryName: values.SubCategoryName.trim(),
    ImageSource: row?.ImageSource ?? null,
    IsActive: row?.IsActive ?? true,
  };
}

export const toSubCategoryOptions = (
  rows: SubCategoryDto[],
  categoryId?: number,
  currentId?: number,
): LookupItem[] =>
  toItems(
    rows.filter(
      (row) => row.CategoryID === categoryId && (row.IsActive || row.SubCategoryID === currentId),
    ),
    (row) => row.SubCategoryID,
    (row) => row.SubCategoryName,
  );

const listSubCategories = (
  bu: BusinessUnit,
  { search, status, page, pageSize, filters }: ServerQuery,
  signal?: AbortSignal,
) =>
  get<Paged<SubCategoryDto>>(
    SUB_CATEGORY_API.list,
    { ...unitParams(bu), search, categoryId: filters.categoryId, status, page, pageSize },
    { signal },
  );

export const subCategoryApi = createPagedCrud<SubCategoryDto, SubCategoryFormValues>({
  key: 'sub-category',
  list: listSubCategories,
  counts: async (bu) => {
    const stats = await get<SubCategoryStatsDto>(SUB_CATEGORY_API.stats, unitParams(bu));
    return {
      all: stats.TotalSubCategories,
      active: stats.ActiveSubCategories,
      inactive: stats.InactiveSubCategories,
    };
  },
  save: (bu, { row, values }) =>
    post<SubCategoryDto>(
      row ? SUB_CATEGORY_API.edit : SUB_CATEGORY_API.create,
      toSubCategoryRequest(bu, row, values),
      row && { params: { id: row.SubCategoryID } },
    ),
  setStatus: (bu, { row, isActive }) =>
    post(SUB_CATEGORY_API.toggleStatus, undefined, {
      params: { id: row.SubCategoryID, ...unitParams(bu), isActive },
    }),
  remove: (bu, row) =>
    post(SUB_CATEGORY_API.remove, undefined, {
      params: { id: row.SubCategoryID, ...unitParams(bu) },
    }),
});

export function useAllSubCategories<Result = SubCategoryDto[]>(
  select?: (rows: SubCategoryDto[]) => Result,
  enabled = true,
) {
  const bu = useBu();
  return useQuery<SubCategoryDto[], ApiError, Result>({
    queryKey: unitQueryKey(bu, 'sub-category', 'all'),
    queryFn: async ({ signal }) => {
      const query = { search: '', page: 1, pageSize: SUB_CATEGORY_OPTIONS_SIZE, filters: {} };
      const { Items } = await listSubCategories(bu, query, signal);
      return Items.sort((a, b) => a.SubCategoryName.localeCompare(b.SubCategoryName));
    },
    select,
    enabled,
  });
}

export const useSubCategoryOptions = (categoryId?: number, currentId?: number) =>
  useAllSubCategories((rows) => toSubCategoryOptions(rows, categoryId, currentId), !!categoryId);
