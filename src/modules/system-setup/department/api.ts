import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { createPagedCrud, unitParams, unitQueryKey, type ServerQuery } from '@/kits/master-data';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { DEPARTMENT_API, DEPARTMENT_OPTIONS_SIZE } from './constants';
import type {
  DepartmentDto,
  DepartmentFormValues,
  DepartmentRequestDto,
  DepartmentStatsDto,
} from './types';

export function toDepartmentRequest(
  bu: BusinessUnit,
  row: DepartmentDto | undefined,
  values: DepartmentFormValues,
): DepartmentRequestDto {
  return {
    AccountID: bu.accountId,
    BusinessUnitID: bu.businessUnitId,
    DepartmentCode: row?.DepartmentCode ?? (values.DepartmentCode.trim().toUpperCase() || null),
    DepartmentName: values.DepartmentName.trim(),
    ImageSource: row?.ImageSource ?? null,
    IsActive: row?.IsActive ?? true,
  };
}

const listDepartments = (
  bu: BusinessUnit,
  { search, status, page, pageSize }: Omit<ServerQuery, 'filters'>,
  signal?: AbortSignal,
) =>
  get<Paged<DepartmentDto>>(
    DEPARTMENT_API.list,
    { ...unitParams(bu), search, status, page, pageSize },
    { signal },
  );

export const departmentApi = createPagedCrud<DepartmentDto, DepartmentFormValues>({
  key: 'department',
  list: listDepartments,
  counts: async (bu) => {
    const stats = await get<DepartmentStatsDto>(DEPARTMENT_API.stats, unitParams(bu));
    return {
      all: stats.TotalDepartments,
      active: stats.ActiveDepartments,
      inactive: stats.InactiveDepartments,
    };
  },
  save: (bu, { row, values }) =>
    post<DepartmentDto>(
      row ? DEPARTMENT_API.edit : DEPARTMENT_API.create,
      toDepartmentRequest(bu, row, values),
      row && { params: { id: row.DepartmentID } },
    ),
  setStatus: (bu, { row, isActive }) =>
    post(DEPARTMENT_API.toggleStatus, undefined, {
      params: { id: row.DepartmentID, ...unitParams(bu), isActive },
    }),
  remove: (bu, row) =>
    post(DEPARTMENT_API.remove, undefined, {
      params: { id: row.DepartmentID, ...unitParams(bu) },
    }),
});

export function useDepartmentOptions() {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'department', 'options'),
    queryFn: async ({ signal }) => {
      const query = {
        search: '',
        status: 'active' as const,
        page: 1,
        pageSize: DEPARTMENT_OPTIONS_SIZE,
      };
      const { Items } = await listDepartments(bu, query, signal);
      return toItems(
        Items,
        (row) => row.DepartmentID,
        (row) => row.DepartmentName,
      );
    },
  });
}
