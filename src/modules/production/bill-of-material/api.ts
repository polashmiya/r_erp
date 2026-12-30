import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { SearchOptions } from '@/kits/documents';
import { toItems, type LookupItem } from '@/kits/lookups';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
} from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useDebouncedValue } from '@/shared/hooks';
import { useBu } from '@/shared/session';
import { BOM_API } from './constants';
import { toBomRequest } from './request';
import type {
  BomDto,
  BomFormValues,
  BomHeadOptionDto,
  BomItemTypeOptionDto,
  BomListRowDto,
  BomPreviewDto,
  BomSettingsDto,
  BomStatsDto,
} from './types';

const KEY = 'bill-of-material';

export const bomApi = createPagedList<BomListRowDto>({
  key: KEY,
  list: (bu, { filters, ...query }, signal) =>
    get<Paged<BomListRowDto>>(
      BOM_API.list,
      { ...unitParams(bu), ...query, ...filters },
      { signal },
    ),
  counts: async (bu) => {
    const stats = await get<BomStatsDto>(BOM_API.stats, unitParams(bu));
    return { all: stats.TotalCount, active: stats.ActiveCount, inactive: stats.InactiveCount };
  },
  setStatus: (bu, { row, isActive }) =>
    post(BOM_API.toggleStatus, undefined, {
      params: { id: row.BomId, ...unitParams(bu), isActive },
    }),
  remove: (bu, row) =>
    post(BOM_API.remove, undefined, { params: { id: row.BomId, ...unitParams(bu) } }),
});

export const useSetDefaultBom = () =>
  useUnitMutation((bu, id: number) =>
    post<BomDto>(BOM_API.setDefault, undefined, { params: { id, ...unitParams(bu) } }),
  );

export const useSaveBom = () =>
  useUnitMutation((bu, { row, values }: SaveInput<BomDto, BomFormValues>) =>
    post<BomDto>(
      row ? BOM_API.edit : BOM_API.create,
      toBomRequest(bu, values),
      row && { params: { id: row.BomId } },
    ),
  );

export function useBom(id: number) {
  const bu = useBu();
  return useQuery<BomDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) => get<BomDto>(BOM_API.details, { id, ...unitParams(bu) }, { signal }),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useBomSettings() {
  const bu = useBu();
  return useQuery<BomSettingsDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'settings'),
    queryFn: ({ signal }) => get<BomSettingsDto>(BOM_API.settings, unitParams(bu), { signal }),
  });
}

function useBomOptions<Row>(
  url: string,
  valueOf: (row: Row) => number,
  labelOf: (row: Row) => string,
) {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, url),
    queryFn: async ({ signal }) =>
      toItems(await get<Row[]>(url, unitParams(bu), { signal }), valueOf, labelOf),
  });
}

export const useBomItemTypes = () =>
  useBomOptions<BomItemTypeOptionDto>(
    BOM_API.itemTypes,
    (row) => row.ItemTypeId,
    (row) => row.ItemTypeName,
  );

export const useOverheadHeads = () =>
  useBomOptions<BomHeadOptionDto>(
    BOM_API.heads,
    (row) => row.ChartOfAccId,
    (row) => `${row.Code} · ${row.Name}`,
  );

export function useBomSearch<Row>(url: string, params?: object) {
  const bu = useBu();
  return (search: string): SearchOptions<Row> => ({
    queryKey: unitQueryKey(bu, KEY, url, params, search),
    queryFn: ({ signal }) => get<Row[]>(url, { ...unitParams(bu), ...params, search }, { signal }),
  });
}

export function useBomPreview(values: BomFormValues, id?: number) {
  const bu = useBu();
  const request = useDebouncedValue(JSON.stringify(toBomRequest(bu, values)));
  return useQuery<BomPreviewDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'preview', id, request),
    queryFn: ({ signal }) =>
      post<BomPreviewDto>(BOM_API.preview, JSON.parse(request), { params: { id }, signal }),
    placeholderData: keepPreviousData,
  });
}
