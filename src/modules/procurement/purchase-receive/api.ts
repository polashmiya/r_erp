import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDepartmentOptions } from '@/kits/lookups';
import { unitParams, unitQueryKey, useUnitMutation } from '@/kits/master-data';
import { get, post, type ApiError } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import {
  ITEM_HISTORY_TOP,
  ITEM_SEARCH_TOP,
  ITEM_SUGGESTION_TOP,
  PURCHASE_RECEIVE_API,
  SUPPLIER_TOP,
} from './constants';
import { toReceiveRequest } from './request';
import type {
  ItemHistoryDto,
  PaymentTypeDto,
  PurchaseItemDto,
  PurchaseReceiveDetailsDto,
  PurchaseReceiveListDto,
  PurchaseReceivePrintDto,
  PurchaseReceiveSavedDto,
  PurchaseSupplierDto,
  ReceiveFilters,
  ReceiveFormValues,
  ReceiveSheet,
} from './types';

const KEY = 'purchase-receive';

export interface ReceiveListQuery {
  filters: ReceiveFilters;
  search: string;
  page: number;
  pageSize: number;
}

export interface ItemClasses {
  departmentIds?: number;
  categoryIds?: number;
  subCategoryIds?: number;
  minorCategoryIds?: number;
}

const fetchList = (
  bu: BusinessUnit,
  { filters, ...query }: ReceiveListQuery,
  signal?: AbortSignal,
) =>
  get<PurchaseReceiveListDto>(
    PURCHASE_RECEIVE_API.list,
    { ...unitParams(bu), ...filters, ...query },
    { signal },
  );

export function useReceiveList(query: ReceiveListQuery) {
  const bu = useBu();
  return useQuery<PurchaseReceiveListDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'list', query),
    queryFn: ({ signal }) => fetchList(bu, query, signal),
    placeholderData: keepPreviousData,
  });
}

export function useFetchReceiveList() {
  const bu = useBu();
  return (query: ReceiveListQuery) => fetchList(bu, query);
}

const fetchDetails = (bu: BusinessUnit, id: number, signal?: AbortSignal) =>
  get<PurchaseReceiveDetailsDto>(
    PURCHASE_RECEIVE_API.details,
    { id, ...unitParams(bu) },
    { signal },
  );

export function useReceive(id: number) {
  const bu = useBu();
  return useQuery<PurchaseReceiveDetailsDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) => fetchDetails(bu, id, signal),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useReceiveSuppliers(search: string) {
  const bu = useBu();
  return useQuery<PurchaseSupplierDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'suppliers', search),
    queryFn: ({ signal }) =>
      get<PurchaseSupplierDto[]>(
        PURCHASE_RECEIVE_API.suppliers,
        { ...unitParams(bu), search, top: SUPPLIER_TOP },
        { signal },
      ),
    placeholderData: keepPreviousData,
  });
}

export function usePaymentTypes() {
  const bu = useBu();
  return useQuery<PaymentTypeDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'payment-types'),
    queryFn: ({ signal }) =>
      get<PaymentTypeDto[]>(PURCHASE_RECEIVE_API.paymentTypes, undefined, { signal }),
  });
}

export function useItemSearch(
  search: string,
  warehouseId: number | undefined,
  classes: ItemClasses,
  enabled: boolean,
) {
  const bu = useBu();
  const client = useQueryClient();
  const departments = useDepartmentOptions();
  const suggest = !search && !Object.values(classes).some(Boolean);

  const optionsFor = (term: string) => ({
    queryKey: unitQueryKey(bu, KEY, 'items', term, warehouseId, classes),
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      get<PurchaseItemDto[]>(
        PURCHASE_RECEIVE_API.items,
        {
          ...unitParams(bu),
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

  const items = useQuery<PurchaseItemDto[], ApiError>({
    ...optionsFor(search),
    enabled: enabled && !!warehouseId && (!suggest || !!departments.data),
  });

  return { items, find: (term: string) => client.fetchQuery(optionsFor(term)) };
}

export function useItemHistory(itemId?: number) {
  const bu = useBu();
  return useQuery<ItemHistoryDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'item-history', itemId),
    queryFn: ({ signal }) =>
      get<ItemHistoryDto>(
        PURCHASE_RECEIVE_API.itemHistory,
        { ...unitParams(bu), itemId, top: ITEM_HISTORY_TOP },
        { signal },
      ),
    enabled: !!itemId,
  });
}

export interface SaveReceiveInput {
  id: number;
  values: ReceiveFormValues;
  needsPaymentDays: boolean;
  receive: boolean;
}

export const useSaveReceive = () =>
  useUnitMutation((bu, { id, values, needsPaymentDays, receive }: SaveReceiveInput) =>
    post<PurchaseReceiveSavedDto>(
      receive ? PURCHASE_RECEIVE_API.save : PURCHASE_RECEIVE_API.saveDraft,
      toReceiveRequest(bu, id, values, needsPaymentDays),
    ),
  );

const useDraftAction = (url: string) =>
  useUnitMutation((bu, PurchaseReceiveId: number) =>
    post<PurchaseReceiveSavedDto>(url, {
      AccountId: bu.accountId,
      BusinessUnitId: bu.businessUnitId,
      PurchaseReceiveId,
    }),
  );

export const useReceiveDraft = () => useDraftAction(PURCHASE_RECEIVE_API.receiveDraft);
export const useDeleteDraft = () => useDraftAction(PURCHASE_RECEIVE_API.deleteDraft);

export function useFetchReceiveSheet() {
  const bu = useBu();
  return async (id: number): Promise<ReceiveSheet> => {
    const [details, print] = await Promise.all([
      fetchDetails(bu, id),
      get<PurchaseReceivePrintDto>(PURCHASE_RECEIVE_API.print, {
        ...unitParams(bu),
        purchaseReceiveId: id,
      }),
    ]);
    return {
      details,
      supplierAddress: print.supplierAddress,
      branchAddress: print.branchAddress,
    };
  };
}
