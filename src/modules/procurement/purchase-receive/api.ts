import { useQuery } from '@tanstack/react-query';
import { createDocumentList } from '@/kits/documents';
import { unitParams, unitQueryKey, useUnitMutation } from '@/kits/master-data';
import { get, post, type ApiError } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { ITEM_HISTORY_TOP, PURCHASE_RECEIVE_API } from './constants';
import { toReceiveForm, toReceiveRequest } from './request';
import type {
  ItemHistoryDto,
  PaymentTypeDto,
  PurchaseReceiveDetailsDto,
  PurchaseReceivePrintDto,
  PurchaseReceiveRowDto,
  PurchaseReceiveSavedDto,
  PurchaseReceiveTotalsDto,
  ReceiveFilters,
  ReceiveFormValues,
  ReceiveSheet,
} from './types';

const KEY = 'purchase-receive';

export const receiveList = createDocumentList<
  PurchaseReceiveRowDto,
  PurchaseReceiveTotalsDto,
  ReceiveFilters
>(KEY, PURCHASE_RECEIVE_API.list);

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

export function useFetchLastReceive() {
  const bu = useBu();
  const fetchPage = receiveList.useFetchPage();
  return async (supplierId: number) => {
    const { Items } = await fetchPage({
      filters: {
        status: 'Received',
        supplierId: String(supplierId),
        branchId: null,
        warehouseId: null,
        fromDate: null,
        toDate: null,
      },
      search: '',
      page: 1,
      pageSize: 1,
    });
    if (!Items[0]) return [];
    const details = await fetchDetails(bu, Items[0].PurchaseReceiveId);
    return toReceiveForm(details).Items.map((line) => ({ ...line, Stock: null, FreeItems: [] }));
  };
}

export function usePaymentTypes() {
  const bu = useBu();
  return useQuery<PaymentTypeDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'payment-types'),
    queryFn: ({ signal }) =>
      get<PaymentTypeDto[]>(PURCHASE_RECEIVE_API.paymentTypes, undefined, { signal }),
  });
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
