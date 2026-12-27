import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { appConfig } from '@/config/app.config';
import { createAttachments } from '@/kits/attachments';
import { toItems, type OptionSource } from '@/kits/lookups';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
  type ServerListApi,
  type ServerQuery,
  type StatusInput,
} from '@/kits/master-data';
import { supplierApi } from '@/modules/system-setup/supplier-profile/api';
import { useProfileOptions } from '@/modules/system-setup/supplier-profile/lookups';
import type { ProfileLookupDto } from '@/modules/system-setup/supplier-profile/types';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { formatNumber } from '@/shared/utils';
import { ITEM_EXPORT_MAX, ITEM_PROFILE_API, SUPPLIER_OPTIONS_SIZE } from './constants';
import { managerCode, toItemRequest } from './request';
import type {
  ItemDto,
  ItemFormValues,
  ItemListDto,
  ItemStatsDto,
  ItemWarehouseStockDto,
} from './types';

const KEY = 'item-profile';

const setItemStatus = (bu: BusinessUnit, { row, isActive }: StatusInput<ItemListDto>) =>
  post(ITEM_PROFILE_API.toggleStatus, undefined, {
    params: { id: row.ItemId, ...unitParams(bu), isActive },
  });

const itemList = createPagedList<ItemListDto>({
  key: KEY,
  list: (bu, { filters, ...query }, signal) =>
    get<Paged<ItemListDto>>(
      ITEM_PROFILE_API.list,
      { ...unitParams(bu), ...query, ...filters },
      { signal },
    ),
  counts: async (bu) => {
    const stats = await get<ItemStatsDto>(ITEM_PROFILE_API.stats, unitParams(bu));
    return { all: stats.TotalItems, active: stats.ActiveItems, inactive: stats.InactiveItems };
  },
  setStatus: setItemStatus,
});

function useFetchExport() {
  const { t } = useTranslation();
  const fetchPage = itemList.useFetchPage();
  return async (query: ServerQuery) => {
    if (query.pageSize > ITEM_EXPORT_MAX)
      throw new Error(t('itemProfile.exportTooMany', { max: formatNumber(ITEM_EXPORT_MAX) }));
    return fetchPage(query);
  };
}

function useSetItemStatus() {
  const { t } = useTranslation();
  return useUnitMutation(async (bu, input: StatusInput<ItemListDto>) => {
    const code = managerCode(input.row);
    if (code) throw new Error(t('itemProfile.statusManaged', { code }));
    return setItemStatus(bu, input);
  });
}

export const itemApi: ServerListApi<ItemListDto> = {
  ...itemList,
  useFetchPage: useFetchExport,
  useSetStatus: useSetItemStatus,
};

export const itemAttachments = createAttachments({
  key: KEY,
  ownerParam: 'itemId',
  urls: {
    list: ITEM_PROFILE_API.attachments,
    upload: ITEM_PROFILE_API.uploadAttachments,
    download: ITEM_PROFILE_API.downloadAttachment,
    remove: ITEM_PROFILE_API.removeAttachment,
  },
});

export const useSaveItem = () =>
  useUnitMutation((bu, { row, values }: SaveInput<ItemDto, ItemFormValues>) =>
    post<ItemDto>(
      row ? ITEM_PROFILE_API.edit : ITEM_PROFILE_API.create,
      toItemRequest(bu, values),
      row && { params: { id: row.ItemId } },
    ),
  );

export const useSaveItemImage = () =>
  useUnitMutation((bu, { itemId, file }: { itemId: number; file?: File }) => {
    const params = { itemId, ...unitParams(bu) };
    if (!file) return post(ITEM_PROFILE_API.removeImage, undefined, { params });
    const body = new FormData();
    body.append('file', file);
    return post(ITEM_PROFILE_API.uploadImage, body, { params, timeout: appConfig.uploadTimeout });
  });

export function useItem(id: number) {
  const bu = useBu();
  return useQuery<ItemDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) =>
      get<ItemDto>(ITEM_PROFILE_API.details, { id, ...unitParams(bu) }, { signal }),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useItemStock(id: number) {
  const bu = useBu();
  return useQuery<ItemWarehouseStockDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'stock', id),
    queryFn: ({ signal }) =>
      get<ItemWarehouseStockDto[]>(ITEM_PROFILE_API.stock, { id, ...unitParams(bu) }, { signal }),
  });
}

export function useMasterItemSearch(excludeItemId?: number) {
  const bu = useBu();
  return async (search: string) => {
    const rows = await get<ProfileLookupDto[]>(ITEM_PROFILE_API.masterItems, {
      ...unitParams(bu),
      search,
      excludeItemId,
    });
    return rows.map(({ Id, Name, Code }) => ({
      value: String(Id),
      label: Name.trim(),
      description: Code ?? undefined,
    }));
  };
}

export const useItemTypeOptions = () => useProfileOptions(ITEM_PROFILE_API.types);

export const useUnitOptions = () => useProfileOptions(ITEM_PROFILE_API.units);

export const useItemSupplyTypeOptions = () => useProfileOptions(ITEM_PROFILE_API.supplyTypes);

export const useVatOptions = () => useProfileOptions(ITEM_PROFILE_API.vatSetups);

const ACTIVE_SUPPLIERS: ServerQuery = {
  search: '',
  status: 'active',
  page: 1,
  pageSize: SUPPLIER_OPTIONS_SIZE,
  filters: {},
};

export function useSupplierOptions(): OptionSource {
  const suppliers = supplierApi.useList(ACTIVE_SUPPLIERS);
  const rows = suppliers.data?.Items;
  const data = useMemo(
    () =>
      rows &&
      toItems(
        rows,
        (row) => row.SupplierId,
        (row) => row.SupplierName.trim(),
      ).sort((a, b) => a.label.localeCompare(b.label)),
    [rows],
  );
  return { ...suppliers, data };
}
