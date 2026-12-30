import { useQuery } from '@tanstack/react-query';
import { appConfig } from '@/config/app.config';
import { toItems, type LookupItem } from '@/kits/lookups';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
} from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { DESIGN_API } from './constants';
import { toDesignRequest } from './request';
import type {
  DesignCodeCheckDto,
  DesignDto,
  DesignFormValues,
  DesignImportResultDto,
  DesignImportRowDto,
  DesignSettingsDto,
  DesignStatsDto,
  GoldLookupDto,
  MetalDto,
} from './types';

const KEY = 'catalog-design';

export const designApi = createPagedList<DesignDto>({
  key: KEY,
  list: (bu, { filters, ...query }, signal) =>
    get<Paged<DesignDto>>(DESIGN_API.list, { ...unitParams(bu), ...query, ...filters }, { signal }),
  counts: async (bu) => {
    const stats = await get<DesignStatsDto>(DESIGN_API.stats, unitParams(bu));
    return { all: stats.TotalCount, active: stats.ActiveCount, inactive: stats.InactiveCount };
  },
  setStatus: (bu, { row, isActive }) =>
    post(DESIGN_API.toggleStatus, undefined, {
      params: { id: row.DesignId, ...unitParams(bu), isActive },
    }),
  remove: (bu, row) =>
    post(DESIGN_API.remove, undefined, { params: { id: row.DesignId, ...unitParams(bu) } }),
});

function useUnitQuery<Data>(url: string, params?: object, enabled = true) {
  const bu = useBu();
  return useQuery<Data, ApiError>({
    queryKey: unitQueryKey(bu, KEY, url, params),
    queryFn: ({ signal }) => get<Data>(url, { ...unitParams(bu), ...params }, { signal }),
    enabled,
  });
}

function useClassOptions(url: string, params?: object, enabled = true) {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, url, params),
    queryFn: async ({ signal }) =>
      toItems(
        await get<GoldLookupDto[]>(url, { ...unitParams(bu), ...params }, { signal }),
        (row) => row.Id,
        (row) => row.Name.trim(),
      ),
    enabled,
  });
}

export const useDesignCategories = () => useClassOptions(DESIGN_API.categories);

export const useDesignSubCategories = (categoryId?: number) =>
  useClassOptions(DESIGN_API.subCategories, { categoryId }, !!categoryId);

export const useDesignMinorCategories = (subCategoryId?: number) =>
  useClassOptions(DESIGN_API.minorCategories, { subCategoryId }, !!subCategoryId);

export const useDesignMetals = () => useUnitQuery<MetalDto[]>(DESIGN_API.metals);

export const useDesignSettings = () => useUnitQuery<DesignSettingsDto>(DESIGN_API.settings);

export const useNextDesignCode = (enabled: boolean) =>
  useUnitQuery<string>(DESIGN_API.nextCode, undefined, enabled);

export function useDesign(id: number) {
  const bu = useBu();
  return useQuery<DesignDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) =>
      get<DesignDto>(DESIGN_API.details, { id, ...unitParams(bu) }, { signal }),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useCheckDesignCode() {
  const bu = useBu();
  return (code: string, excludeId?: number) =>
    get<DesignCodeCheckDto>(DESIGN_API.checkCode, { ...unitParams(bu), code, excludeId });
}

export const useSaveDesign = () =>
  useUnitMutation((bu, { row, values }: SaveInput<DesignDto, DesignFormValues>) =>
    post<DesignDto>(
      row ? DESIGN_API.edit : DESIGN_API.create,
      toDesignRequest(bu, values),
      row && { params: { id: row.DesignId } },
    ),
  );

export const useSaveDesignImage = () =>
  useUnitMutation((bu, { designId, file }: { designId: number; file?: File }) => {
    const params = { designId, ...unitParams(bu) };
    if (!file) return post(DESIGN_API.removeImage, undefined, { params });
    const body = new FormData();
    body.append('file', file);
    return post(DESIGN_API.uploadImage, body, { params, timeout: appConfig.uploadTimeout });
  });

const toImportRequest = (bu: BusinessUnit, Rows: DesignImportRowDto[]) => ({
  AccountId: bu.accountId,
  BusinessUnitId: bu.businessUnitId,
  Rows,
});

export function useCheckImport() {
  const bu = useBu();
  return (rows: DesignImportRowDto[]) =>
    post<DesignImportResultDto>(DESIGN_API.validateImport, toImportRequest(bu, rows));
}

export const useImportDesigns = () =>
  useUnitMutation((bu, rows: DesignImportRowDto[]) =>
    post<DesignImportResultDto>(DESIGN_API.import, toImportRequest(bu, rows)),
  );
