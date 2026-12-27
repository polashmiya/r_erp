import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createAttachments } from '@/kits/attachments';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
  type ServerListApi,
  type ServerQuery,
} from '@/kits/master-data';
import { useProfileOptions } from '@/modules/system-setup/supplier-profile/lookups';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu } from '@/shared/session';
import { formatNumber } from '@/shared/utils';
import { CUSTOMER_EXPORT_MAX, CUSTOMER_PROFILE_API } from './constants';
import { toCustomerRequest } from './request';
import type {
  CustomerDto,
  CustomerFormValues,
  CustomerListDto,
  CustomerStatisticsDto,
  CustomerStatsDto,
} from './types';

const KEY = 'customer-profile';

const customerList = createPagedList<CustomerListDto>({
  key: KEY,
  list: (bu, { filters, ...query }, signal) =>
    get<Paged<CustomerListDto>>(
      CUSTOMER_PROFILE_API.list,
      { ...unitParams(bu), ...query, ...filters },
      { signal },
    ),
  counts: async (bu) => {
    const stats = await get<CustomerStatsDto>(CUSTOMER_PROFILE_API.stats, unitParams(bu));
    return {
      all: stats.TotalCustomers,
      active: stats.ActiveCustomers,
      inactive: stats.InactiveCustomers,
    };
  },
  setStatus: (bu, { row, isActive }) =>
    post(CUSTOMER_PROFILE_API.toggleStatus, undefined, {
      params: { id: row.CustomerId, ...unitParams(bu), isActive },
    }),
});

function useFetchExport() {
  const { t } = useTranslation();
  const fetchPage = customerList.useFetchPage();
  return async (query: ServerQuery) => {
    if (query.pageSize > CUSTOMER_EXPORT_MAX)
      throw new Error(
        t('customerProfile.exportTooMany', { max: formatNumber(CUSTOMER_EXPORT_MAX) }),
      );
    return fetchPage(query);
  };
}

export const customerApi: ServerListApi<CustomerListDto> = {
  ...customerList,
  useFetchPage: useFetchExport,
};

export const customerAttachments = createAttachments({
  key: KEY,
  ownerParam: 'customerId',
  urls: {
    list: CUSTOMER_PROFILE_API.attachments,
    upload: CUSTOMER_PROFILE_API.uploadAttachments,
    download: CUSTOMER_PROFILE_API.downloadAttachment,
    remove: CUSTOMER_PROFILE_API.removeAttachment,
  },
});

export const useSaveCustomer = () =>
  useUnitMutation((bu, { row, values }: SaveInput<CustomerDto, CustomerFormValues>) =>
    post<CustomerDto>(
      row ? CUSTOMER_PROFILE_API.edit : CUSTOMER_PROFILE_API.create,
      toCustomerRequest(bu, row, values),
      row && { params: { id: row.CustomerId } },
    ),
  );

export function useCustomer(id: number) {
  const bu = useBu();
  return useQuery<CustomerDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) =>
      get<CustomerDto>(CUSTOMER_PROFILE_API.details, { id, ...unitParams(bu) }, { signal }),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useCustomerStatistics(id: number) {
  const bu = useBu();
  return useQuery<CustomerStatisticsDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'statistics', id),
    queryFn: ({ signal }) =>
      get<CustomerStatisticsDto>(
        CUSTOMER_PROFILE_API.statistics,
        { id, ...unitParams(bu) },
        { signal },
      ),
  });
}

export const useOfficeOptions = () => useProfileOptions(CUSTOMER_PROFILE_API.offices);

export const usePointOfferOptions = () => useProfileOptions(CUSTOMER_PROFILE_API.pointOffers);

export const useMaritalStatusOptions = () =>
  useProfileOptions(CUSTOMER_PROFILE_API.maritalStatuses);

export const useGenderOptions = () => useProfileOptions(CUSTOMER_PROFILE_API.genders);
