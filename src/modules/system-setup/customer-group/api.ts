import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { createPagedCrud, unitParams, unitQueryKey } from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu } from '@/shared/session';
import { CUSTOMER_GROUP_API } from './constants';
import type {
  CustomerGroupDto,
  CustomerGroupFormValues,
  CustomerGroupLookupDto,
  CustomerGroupRequestDto,
  CustomerGroupStatsDto,
} from './types';

export const toCustomerGroupRequest = (
  row: CustomerGroupDto | undefined,
  values: CustomerGroupFormValues,
): CustomerGroupRequestDto => ({
  GroupName: values.GroupName.trim(),
  IsActive: row?.IsActive ?? true,
});

export const customerGroupApi = createPagedCrud<CustomerGroupDto, CustomerGroupFormValues>({
  key: 'customer-group',
  list: (_bu, { search, status, page, pageSize }, signal) =>
    get<Paged<CustomerGroupDto>>(
      CUSTOMER_GROUP_API.list,
      { search, status, page, pageSize },
      { signal },
    ),
  counts: async (bu) => {
    const stats = await get<CustomerGroupStatsDto>(CUSTOMER_GROUP_API.stats, unitParams(bu));
    return {
      all: stats.TotalGroups,
      active: stats.ActiveGroups,
      inactive: stats.InactiveGroups,
    };
  },
  save: (_bu, { row, values }) =>
    post<CustomerGroupDto>(
      row ? CUSTOMER_GROUP_API.edit : CUSTOMER_GROUP_API.create,
      toCustomerGroupRequest(row, values),
      row && { params: { id: row.GroupId } },
    ),
  setStatus: (_bu, { row, isActive }) =>
    post(CUSTOMER_GROUP_API.toggleStatus, undefined, { params: { id: row.GroupId, isActive } }),
  remove: (_bu, row) => post(CUSTOMER_GROUP_API.remove, undefined, { params: { id: row.GroupId } }),
});

export function useCustomerGroupOptions() {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'customer-group', 'options'),
    queryFn: async ({ signal }) =>
      toItems(
        await get<CustomerGroupLookupDto[]>(CUSTOMER_GROUP_API.options, undefined, { signal }),
        (row) => row.Id,
        (row) => row.Name,
      ),
  });
}
