import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { createPagedCrud, unitParams, unitQueryKey } from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu } from '@/shared/session';
import { SUPPLIER_GROUP_API } from './constants';
import type {
  SupplierGroupDto,
  SupplierGroupFormValues,
  SupplierGroupLookupDto,
  SupplierGroupRequestDto,
  SupplierGroupStatsDto,
} from './types';

export const toSupplierGroupRequest = (
  row: SupplierGroupDto | undefined,
  values: SupplierGroupFormValues,
): SupplierGroupRequestDto => ({
  GroupName: values.GroupName.trim(),
  IsActive: row?.IsActive ?? true,
});

export const supplierGroupApi = createPagedCrud<SupplierGroupDto, SupplierGroupFormValues>({
  key: 'supplier-group',
  list: (_bu, { search, status, page, pageSize }, signal) =>
    get<Paged<SupplierGroupDto>>(
      SUPPLIER_GROUP_API.list,
      { search, status, page, pageSize },
      { signal },
    ),
  counts: async (bu) => {
    const stats = await get<SupplierGroupStatsDto>(SUPPLIER_GROUP_API.stats, unitParams(bu));
    return {
      all: stats.TotalGroups,
      active: stats.ActiveGroups,
      inactive: stats.InactiveGroups,
    };
  },
  save: (_bu, { row, values }) =>
    post<SupplierGroupDto>(
      row ? SUPPLIER_GROUP_API.edit : SUPPLIER_GROUP_API.create,
      toSupplierGroupRequest(row, values),
      row && { params: { id: row.GroupId } },
    ),
  setStatus: (_bu, { row, isActive }) =>
    post(SUPPLIER_GROUP_API.toggleStatus, undefined, { params: { id: row.GroupId, isActive } }),
  remove: (_bu, row) => post(SUPPLIER_GROUP_API.remove, undefined, { params: { id: row.GroupId } }),
});

export function useSupplierGroupOptions() {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'supplier-group', 'options'),
    queryFn: async ({ signal }) =>
      toItems(
        await get<SupplierGroupLookupDto[]>(SUPPLIER_GROUP_API.options, undefined, { signal }),
        (row) => row.Id,
        (row) => row.Name,
      ),
  });
}
