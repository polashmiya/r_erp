import { useQuery } from '@tanstack/react-query';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { get, type ApiError } from '@/shared/api';
import { useBu } from '@/shared/session';
import type { LookupItem } from './OptionSelect';
import { toItems } from './options';

export const LOOKUP_API = {
  branches: '/Reports/GetBranchListByUserPermission',
  warehouses: '/Reports/GetWarehouseListByUserPermission',
  departments: '/Reports/GetItemDepartmentList',
  categories: '/Reports/GetItemCategoryList',
  subCategories: '/Reports/GetItemSubCategoryList',
  minorCategories: '/Reports/GetItemMinorCategoryList',
};

interface BranchDto {
  BranchID: number;
  BranchName: string;
}

interface WarehouseDto {
  WarehouseID: number;
  WarehouseName: string;
}

interface ItemClassDto {
  Value: number;
  Label: string;
}

function useUnitLookup<Row>(
  url: string,
  value: (row: Row) => number,
  label: (row: Row) => string,
  params?: object,
  enabled = true,
) {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'lookup', url, params),
    queryFn: async ({ signal }) =>
      toItems(await get<Row[]>(url, { ...unitParams(bu), ...params }, { signal }), value, (row) =>
        label(row).trim(),
      ),
    enabled,
  });
}

export const useBranchOptions = () =>
  useUnitLookup<BranchDto>(
    LOOKUP_API.branches,
    (row) => row.BranchID,
    (row) => row.BranchName,
  );

export const useWarehouseOptions = (branchId?: number) =>
  useUnitLookup<WarehouseDto>(
    LOOKUP_API.warehouses,
    (row) => row.WarehouseID,
    (row) => row.WarehouseName,
    { branchIds: branchId },
    !!branchId,
  );

const useItemClassOptions = (url: string, params?: object, enabled?: boolean) =>
  useUnitLookup<ItemClassDto>(
    url,
    (row) => row.Value,
    (row) => row.Label,
    params,
    enabled,
  );

export const useDepartmentOptions = () => useItemClassOptions(LOOKUP_API.departments);

export const useCategoryOptions = (departmentId?: number) =>
  useItemClassOptions(LOOKUP_API.categories, { departmentIds: departmentId }, !!departmentId);

export const useSubCategoryOptions = (categoryId?: number) =>
  useItemClassOptions(LOOKUP_API.subCategories, { categoryIds: categoryId }, !!categoryId);

export const useMinorCategoryOptions = (subCategoryId?: number) =>
  useItemClassOptions(
    LOOKUP_API.minorCategories,
    { subCategoryIds: subCategoryId },
    !!subCategoryId,
  );
