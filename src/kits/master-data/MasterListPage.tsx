import type { ListFilters } from '@/shared/hooks';
import { clientList } from './client-list';
import type { ClientListApi, ListApi, ServerListApi, ServerQuery } from './crud-api';
import { MasterListView, type MasterListViewProps } from './MasterListView';
import { useRowStatus } from './useRowStatus';

export type MasterListPageProps<Row, Filters extends ListFilters = ListFilters> = Omit<
  MasterListViewProps<Row, Filters>,
  'source' | 'status'
> & { api: ListApi<Row> };

type SourceProps<Row, Filters extends ListFilters, Api> = Omit<
  MasterListPageProps<Row, Filters>,
  'api'
> & { api: Api };

function ClientMasterList<Row extends object, Filters extends ListFilters>({
  api,
  ...props
}: SourceProps<Row, Filters, ClientListApi<Row>>) {
  const { record, list } = props;
  const query = api.useList();
  const status = useRowStatus(api, record);
  const result = clientList(query.data ?? [], list.query, { ...record, isActive: status.isActive });

  return (
    <MasterListView<Row, Filters>
      {...props}
      api={api}
      status={status}
      source={{
        rows: result.pageRows,
        total: result.total,
        counts: result.counts,
        query,
        fetchAll: () => Promise.resolve(result.rows),
      }}
    />
  );
}

function ServerMasterList<Row extends object, Filters extends ListFilters>({
  api,
  ...props
}: SourceProps<Row, Filters, ServerListApi<Row>>) {
  const { record, list } = props;
  const { search, view, page, pageSize } = list.query;
  const request: ServerQuery = {
    search,
    status: view === 'all' ? undefined : view,
    page,
    pageSize,
    filters: list.filters,
  };
  const query = api.useList(request);
  const counts = api.useCounts();
  const fetchPage = api.useFetchPage();
  const status = useRowStatus(api, record);
  const total = query.data?.TotalCount ?? 0;

  return (
    <MasterListView<Row, Filters>
      {...props}
      api={api}
      status={status}
      source={{
        rows: query.data?.Items ?? [],
        total,
        counts: list.hasActiveFilters ? undefined : (counts.data ?? undefined),
        query,
        fetchAll: async () => (await fetchPage({ ...request, page: 1, pageSize: total })).Items,
      }}
    />
  );
}

export function MasterListPage<Row extends object, Filters extends ListFilters = ListFilters>({
  api,
  ...props
}: MasterListPageProps<Row, Filters>) {
  return api.mode === 'client' ? (
    <ClientMasterList<Row, Filters> api={api} {...props} />
  ) : (
    <ServerMasterList<Row, Filters> api={api} {...props} />
  );
}
