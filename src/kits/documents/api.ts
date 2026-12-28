import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDepartmentOptions } from '@/kits/lookups';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { get, type ApiError, type Paged } from '@/shared/api';
import type { ListFilters } from '@/shared/hooks';
import { useBu, type BusinessUnit } from '@/shared/session';
import { DOCUMENT_API, ITEM_SEARCH_TOP, ITEM_SUGGESTION_TOP, SUPPLIER_TOP } from './constants';
import type { ItemClasses, SearchedItem, SupplierDto } from './types';

export interface DocumentListQuery<Filters extends ListFilters> {
  filters: Filters;
  search: string;
  page: number;
  pageSize: number;
}

export type DocumentPage<Row, Totals> = Paged<Row> & { Totals: Totals };

export function createDocumentList<Row, Totals, Filters extends ListFilters>(
  key: string,
  url: string,
) {
  type Page = DocumentPage<Row, Totals>;
  const fetchPage = (
    bu: BusinessUnit,
    { filters, ...query }: DocumentListQuery<Filters>,
    signal?: AbortSignal,
  ) => get<Page>(url, { ...unitParams(bu), ...filters, ...query }, { signal });

  function useList(query: DocumentListQuery<Filters>) {
    const bu = useBu();
    return useQuery<Page, ApiError>({
      queryKey: unitQueryKey(bu, key, 'list', query),
      queryFn: ({ signal }) => fetchPage(bu, query, signal),
      placeholderData: keepPreviousData,
    });
  }

  function useFetchPage() {
    const bu = useBu();
    return (query: DocumentListQuery<Filters>) => fetchPage(bu, query);
  }

  return { useList, useFetchPage };
}

export type DocumentListApi<Row, Totals, Filters extends ListFilters> = ReturnType<
  typeof createDocumentList<Row, Totals, Filters>
>;

export function useSuppliers(search: string) {
  const bu = useBu();
  return useQuery<SupplierDto[], ApiError>({
    queryKey: unitQueryKey(bu, 'document', 'suppliers', search),
    queryFn: ({ signal }) =>
      get<SupplierDto[]>(
        DOCUMENT_API.suppliers,
        { ...unitParams(bu), search, top: SUPPLIER_TOP },
        { signal },
      ),
    placeholderData: keepPreviousData,
  });
}

export function useItemSearch<Item extends SearchedItem>({
  url,
  params,
  search,
  warehouseId,
  classes,
  enabled,
}: {
  url: string;
  params?: object;
  search: string;
  warehouseId?: number;
  classes: ItemClasses;
  enabled: boolean;
}) {
  const bu = useBu();
  const client = useQueryClient();
  const departments = useDepartmentOptions();
  const suggest = !search && !Object.values(classes).some(Boolean);

  const optionsFor = (term: string) => ({
    queryKey: unitQueryKey(bu, 'document', 'items', url, params, term, warehouseId, classes),
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      get<Item[]>(
        url,
        {
          ...unitParams(bu),
          ...params,
          warehouseId,
          search: term,
          ...classes,
          ...(suggest && !term
            ? { departmentIds: departments.data?.map((item) => item.value).join(',') }
            : {}),
          top: term ? ITEM_SEARCH_TOP : ITEM_SUGGESTION_TOP,
        },
        { signal },
      ),
  });

  const items = useQuery<Item[], ApiError>({
    ...optionsFor(search),
    enabled: enabled && !!warehouseId && (!suggest || !!departments.data),
  });

  return { items, find: (term: string) => client.fetchQuery(optionsFor(term)) };
}
