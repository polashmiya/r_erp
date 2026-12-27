import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { unitQueryKey, useUnitMutation } from '@/kits/master-data';
import { env } from '@/config/env';
import { get, post, type ApiError, type Paged } from '@/shared/api';
import { useBu } from '@/shared/session';
import { BACKUP_API, BACKUP_EXPORT_PAGE_SIZE, BACKUP_POLL_MS } from './constants';
import type {
  BackupEstimateDto,
  BackupFilters,
  BackupHistoryItemDto,
  BackupJobDto,
  BackupSetupDto,
  BackupStartRequestDto,
  BackupStatsDto,
  BackupView,
} from './types';

export interface BackupQuery {
  search: string;
  status: BackupView;
  filters: BackupFilters;
}

const KEY = 'database-backup';

function useBackupQuery<Data>(url: string) {
  const bu = useBu();
  return useQuery<Data, ApiError>({
    queryKey: unitQueryKey(bu, KEY, url),
    queryFn: ({ signal }) => get<Data>(url, undefined, { signal }),
  });
}

export const useBackupSetup = () => useBackupQuery<BackupSetupDto>(BACKUP_API.setup);
export const useBackupStats = () => useBackupQuery<BackupStatsDto>(BACKUP_API.stats);
export const useBackupCreators = () => useBackupQuery<string[]>(BACKUP_API.creators);
export const useActiveBackup = () => useBackupQuery<BackupJobDto | null>(BACKUP_API.active);

const fetchHistory = (
  { search, status, filters }: BackupQuery,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
) =>
  get<Paged<BackupHistoryItemDto>>(
    BACKUP_API.history,
    {
      search,
      status: status === 'all' ? undefined : status,
      backupType: filters.type,
      createdBy: filters.createdBy,
      fromDate: filters.from,
      toDate: filters.to,
      page,
      pageSize,
    },
    { signal },
  );

export function useBackupHistory(query: BackupQuery, page: number, pageSize: number) {
  const bu = useBu();
  return useQuery<Paged<BackupHistoryItemDto>, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'history', query, page, pageSize),
    queryFn: ({ signal }) => fetchHistory(query, page, pageSize, signal),
    placeholderData: keepPreviousData,
  });
}

export async function fetchAllBackups(query: BackupQuery, total: number) {
  const rows: BackupHistoryItemDto[] = [];
  const pages = Math.ceil(total / BACKUP_EXPORT_PAGE_SIZE);
  for (let page = 1; page <= pages; page += 1) {
    rows.push(...(await fetchHistory(query, page, BACKUP_EXPORT_PAGE_SIZE)).Items);
  }
  return rows;
}

export function useBackupEstimate(databaseName?: string, backupType?: string) {
  const bu = useBu();
  return useQuery<BackupEstimateDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'estimate', databaseName, backupType),
    queryFn: ({ signal }) =>
      get<BackupEstimateDto>(BACKUP_API.estimate, { databaseName, backupType }, { signal }),
    enabled: !!databaseName && !!backupType,
  });
}

export function useBackupJob(id: number | undefined) {
  const bu = useBu();
  const client = useQueryClient();
  const queryKey = unitQueryKey(bu, KEY, 'job', id);
  return useQuery<BackupJobDto, ApiError>({
    queryKey,
    queryFn: async ({ signal }) => {
      const before = client.getQueryData<BackupJobDto>(queryKey);
      const job = await get<BackupJobDto>(BACKUP_API.status, { id }, { signal });
      if (before?.Status === 'Running' && job.Status !== 'Running') {
        for (const part of ['history', BACKUP_API.stats, BACKUP_API.active]) {
          void client.invalidateQueries({ queryKey: unitQueryKey(bu, KEY, part) });
        }
      }
      return job;
    },
    enabled: id !== undefined,
    staleTime: 0,
    refetchInterval: ({ state }) => (state.data?.Status === 'Running' ? BACKUP_POLL_MS : false),
  });
}

export const useStartBackup = () =>
  useUnitMutation((_bu, request: BackupStartRequestDto) =>
    post<BackupJobDto>(BACKUP_API.start, request),
  );

export const useCancelBackup = () =>
  useUnitMutation((_bu, id: number) =>
    post<BackupJobDto>(BACKUP_API.cancel, undefined, { params: { id } }),
  );

export function downloadBackup(id: number) {
  const link = document.createElement('a');
  link.href = `${env.apiOrigin}${BACKUP_API.download}?id=${id}`;
  link.download = '';
  link.click();
}
