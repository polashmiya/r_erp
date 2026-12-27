import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { createPagedCrud, unitParams, unitQueryKey, type ServerQuery } from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { LOCATION_API } from './constants';
import type {
  BranchDto,
  LocationDto,
  LocationFormValues,
  LocationLookupDto,
  LocationRequestDto,
  WarehouseDto,
} from './types';

export function toLocationRequest(
  bu: BusinessUnit,
  values: LocationFormValues,
): LocationRequestDto {
  return {
    AccountID: bu.accountId,
    BusinessUnitID: bu.businessUnitId,
    BranchID: values.BranchID ?? 0,
    WarehouseID: values.WarehouseID ?? 0,
    LocationName: values.LocationName.trim(),
    LocationTypeID: values.LocationTypeID ?? 0,
    LocationGroupID: values.LocationGroupID || null,
    Remarks: values.Remarks?.trim() || null,
  };
}

const listLocations = (
  bu: BusinessUnit,
  { filters, ...query }: ServerQuery,
  signal?: AbortSignal,
) =>
  get<Paged<LocationDto>>(
    LOCATION_API.list,
    { ...unitParams(bu), ...query, ...filters },
    { signal },
  );

export const locationApi = createPagedCrud<LocationDto, LocationFormValues>({
  key: 'location',
  list: listLocations,
  counts: async (bu) => {
    const count = async (status?: 'active') => {
      const query = { search: '', status, page: 1, pageSize: 1, filters: {} };
      return (await listLocations(bu, query)).TotalCount;
    };
    const [all, active] = await Promise.all([count(), count('active')]);
    return { all, active, inactive: all - active };
  },
  save: (bu, { row, values }) =>
    post<LocationDto>(
      row ? LOCATION_API.edit : LOCATION_API.create,
      toLocationRequest(bu, values),
      row && { params: { id: row.LocationID } },
    ),
  setStatus: (bu, { row, isActive }) =>
    post(LOCATION_API.toggleStatus, undefined, {
      params: { id: row.LocationID, ...unitParams(bu), isActive },
    }),
});

export function useLocationOptions(
  branchId?: number,
  warehouseId?: number,
  locationTypeId?: number,
) {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'location', 'options', branchId, warehouseId, locationTypeId),
    queryFn: async ({ signal }) =>
      toItems(
        await get<LocationLookupDto[]>(
          LOCATION_API.options,
          { ...unitParams(bu), branchId, warehouseId, locationTypeId },
          { signal },
        ),
        (row) => row.LocationID,
        (row) => row.LocationName,
      ),
  });
}

export function useBranchOptions() {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'branch', 'options'),
    queryFn: async ({ signal }) =>
      toItems(
        await get<BranchDto[]>(LOCATION_API.branches, unitParams(bu), { signal }),
        (row) => row.BranchID,
        (row) => row.BranchName.trim(),
      ),
  });
}

export function useWarehouseOptions(branchId?: number) {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'warehouse', 'options', branchId),
    queryFn: async ({ signal }) =>
      toItems(
        await get<WarehouseDto[]>(
          LOCATION_API.warehouses,
          { ...unitParams(bu), branchIds: branchId },
          { signal },
        ),
        (row) => row.WarehouseID,
        (row) => row.WarehouseName.trim(),
      ),
    enabled: !!branchId,
  });
}
