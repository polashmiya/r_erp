import { keepPreviousData, skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDepartmentOptions } from '@/kits/lookups';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { get, type ApiError, type Paged } from '@/shared/api';
import type { ListFilters } from '@/shared/hooks';
import { useBu, type BusinessUnit } from '@/shared/session';
import type { FilterOptions } from '@/shared/ui';
import { DOCUMENT_API, ITEM_SEARCH_TOP, ITEM_SUGGESTION_TOP, SUPPLIER_TOP } from './constants';
import type { SearchOptions } from './SearchBox';
import type { ItemClasses, ItemSource, SearchedItem, SupplierDto } from './types';

export interface DocumentListQuery<Filters extends ListFilters> {
  filters: Filters;
  search: string;
  page: number;
  pageSize: number;
}

export type DocumentPage<Row, Totals> = Pick<Paged<Row>, 'Items' | 'TotalCount'> & {
  Totals: Totals;
};

export function createDocumentListFrom<Row, Totals, Filters extends ListFilters>(
  key: string,
  fetchPage: (
    bu: BusinessUnit,
    query: DocumentListQuery<Filters>,
    signal?: AbortSignal,
  ) => Promise<DocumentPage<Row, Totals>>,
) {
  type Page = DocumentPage<Row, Totals>;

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

export const createDocumentList = <Row, Totals, Filters extends ListFilters>(
  key: string,
  url: string,
  params?: object,
) =>
  createDocumentListFrom<Row, Totals, Filters>(key, (bu, { filters, ...query }, signal) =>
    get(url, { ...unitParams(bu), ...params, ...filters, ...query }, { signal }),
  );

export type DocumentListApi<Row, Totals, Filters extends ListFilters> = ReturnType<
  typeof createDocumentListFrom<Row, Totals, Filters>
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

export function usePickedSupplier(supplierId?: number | null) {
  const bu = useBu();
  const client = useQueryClient();
  const keyOf = (id?: number | null) => unitQueryKey(bu, 'document', 'supplier', id);
  const { data } = useQuery<SupplierDto>({
    queryKey: keyOf(supplierId),
    queryFn: skipToken,
  });
  const remember = (supplier: SupplierDto) =>
    client.setQueryData(keyOf(supplier.SupplierId), supplier);
  return { supplier: data, remember };
}

export function useSupplierFilter(search: string): FilterOptions {
  const { data = [], isFetching, error } = useSuppliers(search);
  return {
    options: data.map((supplier) => ({
      value: String(supplier.SupplierId),
      label: supplier.SupplierName,
      detail: supplier.SupplierCode,
    })),
    loading: isFetching,
    error: error?.message,
  };
}

export function useItemOptions<Item extends SearchedItem>(
  { url, params, detailOf }: ItemSource<Item>,
  warehouseId: number | undefined,
  search: string,
): FilterOptions {
  const optionsFor = useItemSearch<Item>({ url, params, warehouseId });
  const {
    data = [],
    isFetching,
    error,
  } = useQuery<Item[], ApiError>({
    ...optionsFor(search),
    placeholderData: keepPreviousData,
  });
  return {
    options: data.map((item) => ({
      value: String(item.ItemId),
      label: item.ItemName,
      detail: detailOf(item),
    })),
    loading: isFetching,
    error: error?.message,
  };
}

export function useItemSearch<Item extends SearchedItem>({
  url,
  params,
  warehouseId,
  classes = {},
  top,
}: {
  url: string;
  params?: object;
  warehouseId?: number;
  classes?: ItemClasses;
  top?: number;
}) {
  const bu = useBu();
  const departments = useDepartmentOptions();
  const isWide = !Object.values(classes).some(Boolean);

  return (search: string): SearchOptions<Item> => {
    const suggest = isWide && !search;
    return {
      queryKey: unitQueryKey(
        bu,
        'document',
        'items',
        url,
        params,
        search,
        warehouseId,
        classes,
        top,
      ),
      queryFn: ({ signal }) =>
        get<Item[]>(
          url,
          {
            ...unitParams(bu),
            ...params,
            warehouseId,
            search,
            ...classes,
            ...(suggest && {
              departmentIds: departments.data?.map((item) => item.value).join(','),
            }),
            top: top ?? (search ? ITEM_SEARCH_TOP : ITEM_SUGGESTION_TOP),
          },
          { signal },
        ),
      enabled: !!warehouseId && (!suggest || !!departments.data),
    };
  };
}
