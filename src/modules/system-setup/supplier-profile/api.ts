import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { createAttachments } from '@/kits/attachments';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
} from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu } from '@/shared/session';
import { PURCHASE_PAGE_SIZE, SUPPLIER_PROFILE_API } from './constants';
import { toSupplierRequest } from './request';
import type {
  SupplierDto,
  SupplierFormValues,
  SupplierListDto,
  SupplierPurchaseHistoryDto,
  SupplierStatisticsDto,
  SupplierStatsDto,
} from './types';

const KEY = 'supplier-profile';

export const supplierApi = createPagedList<SupplierListDto>({
  key: KEY,
  list: (bu, { filters, ...query }, signal) =>
    get<Paged<SupplierListDto>>(
      SUPPLIER_PROFILE_API.list,
      { ...unitParams(bu), ...query, ...filters },
      { signal },
    ),
  counts: async (bu) => {
    const stats = await get<SupplierStatsDto>(SUPPLIER_PROFILE_API.stats, unitParams(bu));
    return {
      all: stats.TotalSuppliers,
      active: stats.ActiveSuppliers,
      inactive: stats.InactiveSuppliers,
    };
  },
  setStatus: (bu, { row, isActive }) =>
    post(SUPPLIER_PROFILE_API.toggleStatus, undefined, {
      params: { id: row.SupplierId, ...unitParams(bu), isActive },
    }),
});

export const supplierAttachments = createAttachments({
  key: KEY,
  ownerParam: 'supplierId',
  urls: {
    list: SUPPLIER_PROFILE_API.attachments,
    upload: SUPPLIER_PROFILE_API.uploadAttachments,
    download: SUPPLIER_PROFILE_API.downloadAttachment,
    remove: SUPPLIER_PROFILE_API.removeAttachment,
  },
});

export const useSaveSupplier = () =>
  useUnitMutation((bu, { row, values }: SaveInput<SupplierDto, SupplierFormValues>) =>
    post<SupplierDto>(
      row ? SUPPLIER_PROFILE_API.edit : SUPPLIER_PROFILE_API.create,
      toSupplierRequest(bu, row, values),
      row && { params: { id: row.SupplierId } },
    ),
  );

export function useSupplier(id: number) {
  const bu = useBu();
  return useQuery<SupplierDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) =>
      get<SupplierDto>(SUPPLIER_PROFILE_API.details, { id, ...unitParams(bu) }, { signal }),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useSupplierStatistics(id: number) {
  const bu = useBu();
  return useQuery<SupplierStatisticsDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'statistics', id),
    queryFn: ({ signal }) =>
      get<SupplierStatisticsDto>(
        SUPPLIER_PROFILE_API.statistics,
        { id, ...unitParams(bu) },
        { signal },
      ),
  });
}

export function useSupplierPurchases(id: number, page: number) {
  const bu = useBu();
  return useQuery<Paged<SupplierPurchaseHistoryDto>, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'purchases', id, page),
    queryFn: ({ signal }) =>
      get<Paged<SupplierPurchaseHistoryDto>>(
        SUPPLIER_PROFILE_API.purchases,
        { id, ...unitParams(bu), page, pageSize: PURCHASE_PAGE_SIZE },
        { signal },
      ),
    placeholderData: keepPreviousData,
  });
}
