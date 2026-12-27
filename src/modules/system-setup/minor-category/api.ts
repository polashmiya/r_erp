import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { createPagedCrud, unitParams, unitQueryKey, type ServerQuery } from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { MINOR_CATEGORY_API, MINOR_CATEGORY_OPTIONS_SIZE } from './constants';
import type {
  MinorCategoryDto,
  MinorCategoryFormValues,
  MinorCategoryRequestDto,
  MinorCategoryStatsDto,
} from './types';

export function toMinorCategoryRequest(
  bu: BusinessUnit,
  row: MinorCategoryDto | undefined,
  values: MinorCategoryFormValues,
): MinorCategoryRequestDto {
  return {
    AccountID: bu.accountId,
    BusinessUnitID: bu.businessUnitId,
    SubCategoryID: values.SubCategoryID,
    MinorCategoryName: values.MinorCategoryName.trim(),
    ImageSource: row?.ImageSource ?? null,
    IsActive: row?.IsActive ?? true,
  };
}

const listMinorCategories = (
  bu: BusinessUnit,
  { search, status, page, pageSize, filters }: ServerQuery,
  signal?: AbortSignal,
) =>
  get<Paged<MinorCategoryDto>>(
    MINOR_CATEGORY_API.list,
    { ...unitParams(bu), search, subCategoryId: filters.subCategoryId, status, page, pageSize },
    { signal },
  );

export const minorCategoryApi = createPagedCrud<MinorCategoryDto, MinorCategoryFormValues>({
  key: 'minor-category',
  list: listMinorCategories,
  counts: async (bu) => {
    const stats = await get<MinorCategoryStatsDto>(MINOR_CATEGORY_API.stats, unitParams(bu));
    return {
      all: stats.TotalMinorCategories,
      active: stats.ActiveMinorCategories,
      inactive: stats.InactiveMinorCategories,
    };
  },
  save: (bu, { row, values }) =>
    post<MinorCategoryDto>(
      row ? MINOR_CATEGORY_API.edit : MINOR_CATEGORY_API.create,
      toMinorCategoryRequest(bu, row, values),
      row && { params: { id: row.MinorCategoryID } },
    ),
  setStatus: (bu, { row, isActive }) =>
    post(MINOR_CATEGORY_API.toggleStatus, undefined, {
      params: { id: row.MinorCategoryID, ...unitParams(bu), isActive },
    }),
  remove: (bu, row) =>
    post(MINOR_CATEGORY_API.remove, undefined, {
      params: { id: row.MinorCategoryID, ...unitParams(bu) },
    }),
});

export function useMinorCategoryOptions(subCategoryId?: number, currentId?: number) {
  const bu = useBu();
  return useQuery<MinorCategoryDto[], ApiError, LookupItem[]>({
    queryKey: unitQueryKey(bu, 'minor-category', 'options', subCategoryId),
    queryFn: async ({ signal }) => {
      const query = {
        search: '',
        page: 1,
        pageSize: MINOR_CATEGORY_OPTIONS_SIZE,
        filters: { subCategoryId: String(subCategoryId) },
      };
      const { Items } = await listMinorCategories(bu, query, signal);
      return Items.sort((a, b) => a.MinorCategoryName.localeCompare(b.MinorCategoryName));
    },
    select: (rows) =>
      toItems(
        rows.filter((row) => row.IsActive || row.MinorCategoryID === currentId),
        (row) => row.MinorCategoryID,
        (row) => row.MinorCategoryName,
      ),
    enabled: !!subCategoryId,
  });
}
