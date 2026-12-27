import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { createPagedCrud, unitParams, unitQueryKey, type ServerQuery } from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { CATEGORY_API, CATEGORY_OPTIONS_SIZE } from './constants';
import type {
  CategoryDto,
  CategoryFormValues,
  CategoryRequestDto,
  CategoryStatsDto,
} from './types';

export function toCategoryRequest(
  bu: BusinessUnit,
  row: CategoryDto | undefined,
  values: CategoryFormValues,
): CategoryRequestDto {
  return {
    AccountID: bu.accountId,
    BusinessUnitID: bu.businessUnitId,
    DepartmentID: values.DepartmentID,
    CategoryCode: row?.CategoryCode ?? values.CategoryCode.trim().toUpperCase(),
    CategoryName: values.CategoryName.trim(),
    ImageSource: row?.ImageSource ?? null,
    IsActive: row?.IsActive ?? true,
  };
}

export const toCategoryOptions = (
  rows: CategoryDto[],
  departmentId?: number,
  currentId?: number,
): LookupItem[] =>
  toItems(
    rows.filter(
      (row) =>
        (!departmentId || row.DepartmentID === departmentId) &&
        (row.IsActive || row.CategoryID === currentId),
    ),
    (row) => row.CategoryID,
    (row) => row.CategoryName,
  );

const listCategories = (
  bu: BusinessUnit,
  { search, status, page, pageSize, filters }: ServerQuery,
  signal?: AbortSignal,
) =>
  get<Paged<CategoryDto>>(
    CATEGORY_API.list,
    { ...unitParams(bu), search, departmentId: filters.departmentId, status, page, pageSize },
    { signal },
  );

export const categoryApi = createPagedCrud<CategoryDto, CategoryFormValues>({
  key: 'category',
  list: listCategories,
  counts: async (bu) => {
    const stats = await get<CategoryStatsDto>(CATEGORY_API.stats, unitParams(bu));
    return {
      all: stats.TotalCategories,
      active: stats.ActiveCategories,
      inactive: stats.InactiveCategories,
    };
  },
  save: (bu, { row, values }) =>
    post<CategoryDto>(
      row ? CATEGORY_API.edit : CATEGORY_API.create,
      toCategoryRequest(bu, row, values),
      row && { params: { id: row.CategoryID } },
    ),
  setStatus: (bu, { row, isActive }) =>
    post(CATEGORY_API.toggleStatus, undefined, {
      params: { id: row.CategoryID, ...unitParams(bu), isActive },
    }),
  remove: (bu, row) =>
    post(CATEGORY_API.remove, undefined, { params: { id: row.CategoryID, ...unitParams(bu) } }),
});

export function useAllCategories<Result = CategoryDto[]>(select?: (rows: CategoryDto[]) => Result) {
  const bu = useBu();
  return useQuery<CategoryDto[], ApiError, Result>({
    queryKey: unitQueryKey(bu, 'category', 'all'),
    queryFn: async ({ signal }) => {
      const query = { search: '', page: 1, pageSize: CATEGORY_OPTIONS_SIZE, filters: {} };
      const { Items } = await listCategories(bu, query, signal);
      return Items.sort((a, b) => a.CategoryName.localeCompare(b.CategoryName));
    },
    select,
  });
}

export const useCategoryOptions = (departmentId?: number, currentId?: number) =>
  useAllCategories((rows) => toCategoryOptions(rows, departmentId, currentId));
