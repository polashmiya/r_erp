import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { get, type ApiError } from '@/shared/api';
import type { ListSort } from '@/shared/hooks';
import { useBu, type BusinessUnit } from '@/shared/session';
import { ACTIVITY_EXPORT_PAGE_SIZE, ACTIVITY_TOP_COUNT, USER_ACTIVITY_API } from './constants';
import type {
  ActivityFilters,
  ActivityReportDto,
  ActivityRowDto,
  ActivitySort,
  ActivityUserDto,
} from './types';

export interface ActivityQuery {
  filters: ActivityFilters;
  search: string;
  sort?: ListSort<ActivitySort>;
}

interface ActivityPage {
  page: number;
  pageSize: number;
}

export const toActivityParams = (
  bu: BusinessUnit,
  { search, sort, filters: { user, event, from, to } }: ActivityQuery,
  { page, pageSize }: ActivityPage,
) => ({
  ...unitParams(bu),
  fromDate: from,
  toDate: to,
  userIds: user,
  eventTypes: event,
  search,
  topN: ACTIVITY_TOP_COUNT,
  pageNumber: page,
  pageSize,
  sortColumn: sort?.field,
  sortDirection: sort?.order,
});

const fetchReport = (
  bu: BusinessUnit,
  query: ActivityQuery,
  page: ActivityPage,
  signal?: AbortSignal,
) =>
  get<ActivityReportDto>(USER_ACTIVITY_API.report, toActivityParams(bu, query, page), { signal });

export function useActivityReport(query: ActivityQuery, page: ActivityPage) {
  const bu = useBu();
  return useQuery<ActivityReportDto, ApiError>({
    queryKey: unitQueryKey(bu, 'user-activity', query, page),
    queryFn: ({ signal }) => fetchReport(bu, query, page, signal),
    placeholderData: keepPreviousData,
  });
}

export function useFetchAllActivity() {
  const bu = useBu();
  return async (query: ActivityQuery, total: number) => {
    const rows: ActivityRowDto[] = [];
    const pages = Math.ceil(total / ACTIVITY_EXPORT_PAGE_SIZE);
    for (let page = 1; page <= pages; page += 1) {
      const report = await fetchReport(bu, query, { page, pageSize: ACTIVITY_EXPORT_PAGE_SIZE });
      rows.push(...report.details);
    }
    return rows;
  };
}

export function useActivityUsers() {
  const bu = useBu();
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, 'user-activity', 'users'),
    queryFn: async ({ signal }) =>
      toItems(
        await get<ActivityUserDto[]>(USER_ACTIVITY_API.users, unitParams(bu), { signal }),
        (row) => row.Value,
        (row) => row.Label || row.Code,
      ),
  });
}
