import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { createPagedCrud, unitParams, unitQueryKey, type ServerQuery } from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { LOCATION_GROUP_API } from './constants';
import type {
  LocationGroupDto,
  LocationGroupFormValues,
  LocationGroupLookupDto,
  LocationGroupRequestDto,
  LocationTypeDto,
} from './types';

export function toLocationGroupRequest(
  bu: BusinessUnit,
  values: LocationGroupFormValues,
): LocationGroupRequestDto {
  return {
    AccountID: bu.accountId,
    BusinessUnitID: bu.businessUnitId,
    LocationGroupName: values.LocationGroupName.trim(),
    LocationTypeID: values.LocationTypeID ?? 0,
  };
}

const listLocationGroups = (
  bu: BusinessUnit,
  { filters, ...query }: ServerQuery,
  signal?: AbortSignal,
) =>
  get<Paged<LocationGroupDto>>(
    LOCATION_GROUP_API.list,
    { ...unitParams(bu), ...query, ...filters },
    { signal },
  );

export const locationGroupApi = createPagedCrud<LocationGroupDto, LocationGroupFormValues>({
  key: 'location-group',
  list: listLocationGroups,
  counts: async (bu) => {
    const count = async (status?: 'active') => {
      const query = { search: '', status, page: 1, pageSize: 1, filters: {} };
      return (await listLocationGroups(bu, query)).TotalCount;
    };
    const [all, active] = await Promise.all([count(), count('active')]);
    return { all, active, inactive: all - active };
  },
  save: (bu, { row, values }) =>
    post<LocationGroupDto>(
      row ? LOCATION_GROUP_API.edit : LOCATION_GROUP_API.create,
      toLocationGroupRequest(bu, values),
      row && { params: { id: row.LocationGroupID } },
    ),
  setStatus: (bu, { row, isActive }) =>
    post(LOCATION_GROUP_API.toggleStatus, undefined, {
      params: { id: row.LocationGroupID, ...unitParams(bu), isActive },
    }),
});

export function useLocationTypeOptions() {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'location-type', 'options'),
    queryFn: async ({ signal }) =>
      toItems(
        await get<LocationTypeDto[]>(
          LOCATION_GROUP_API.types,
          { accountId: bu.accountId },
          { signal },
        ),
        (row) => row.LocationTypeID,
        (row) => row.LocationTypeName,
      ),
  });
}

export function useLocationGroupOptions(locationTypeId?: number, activeOnly = true) {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'location-group', 'options', locationTypeId, activeOnly),
    queryFn: async ({ signal }) =>
      toItems(
        await get<LocationGroupLookupDto[]>(
          LOCATION_GROUP_API.options,
          { ...unitParams(bu), locationTypeId, activeOnly },
          { signal },
        ),
        (row) => row.LocationGroupID,
        (row) => row.LocationGroupName,
      ),
  });
}
