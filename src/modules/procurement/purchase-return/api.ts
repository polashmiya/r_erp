import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createDocumentList, type ItemClasses } from '@/kits/documents';
import { unitParams, unitQueryKey, useUnitMutation } from '@/kits/master-data';
import { get, post, type ApiError } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import type { FilterOptions } from '@/shared/ui';
import { formatDate, formatQuantity } from '@/shared/utils';
import { GRN_TOP, PURCHASE_RETURN_API, RETURNABLE_TOP } from './constants';
import { toReturnRequest } from './request';
import type {
  ApprovalFilters,
  GrnDto,
  GrnLine,
  PurchaseReturnDetailsDto,
  PurchaseReturnHeaderDto,
  PurchaseReturnPrintDto,
  PurchaseReturnRowDto,
  PurchaseReturnSavedDto,
  PurchaseReturnTotalsDto,
  ReturnableLineDto,
  ReturnFilters,
  ReturnFormValues,
  ReturnSheet,
} from './types';

const KEY = 'purchase-return';

export interface ReturnSource {
  supplierId?: number;
  branchId?: number;
  warehouseId?: number;
  excludeReturnId: number;
}

export interface ReturnableFilters extends ItemClasses {
  grnIds: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  itemId: string | null;
}

export const returnList = createDocumentList<
  PurchaseReturnRowDto,
  PurchaseReturnTotalsDto,
  ReturnFilters
>(KEY, PURCHASE_RETURN_API.list);

export const approvalList = createDocumentList<
  PurchaseReturnRowDto,
  PurchaseReturnTotalsDto,
  ApprovalFilters
>(`${KEY}-approval`, PURCHASE_RETURN_API.approvalList);

const fetchDetails = (bu: BusinessUnit, id: number, signal?: AbortSignal) =>
  get<PurchaseReturnDetailsDto>(PURCHASE_RETURN_API.details, { id, ...unitParams(bu) }, { signal });

export function useReturn(id: number) {
  const bu = useBu();
  return useQuery<PurchaseReturnDetailsDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) => fetchDetails(bu, id, signal),
    enabled: id > 0,
    gcTime: 0,
  });
}

export function useGrnOptions(source: ReturnSource, search: string): FilterOptions {
  const { t } = useTranslation();
  const bu = useBu();
  const {
    data = [],
    isFetching,
    error,
  } = useQuery<GrnDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'grns', source, search),
    queryFn: ({ signal }) =>
      get<GrnDto[]>(
        PURCHASE_RETURN_API.grns,
        { ...unitParams(bu), ...source, search, top: GRN_TOP },
        { signal },
      ),
    placeholderData: keepPreviousData,
  });
  return {
    options: data.map((grn) => ({
      value: String(grn.PurchaseReceiveId),
      label: grn.GrnCode,
      detail: [
        formatDate(grn.TransactionDate),
        grn.ChallanNo && t('document.challanIs', { no: grn.ChallanNo }),
        t('purchaseReturn.returnableIs', { qty: formatQuantity(grn.ReturnableQty) }),
      ]
        .filter(Boolean)
        .join(' · '),
    })),
    loading: isFetching,
    error: error?.message,
  };
}

export function useReturnableLines(
  source: ReturnSource,
  filters: ReturnableFilters,
  asOfDate: string | null,
) {
  const bu = useBu();
  return useQuery<GrnLine[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'returnable', source, filters, asOfDate),
    queryFn: async ({ signal }) => {
      const lines = await get<ReturnableLineDto[]>(
        PURCHASE_RETURN_API.returnableLines,
        { ...unitParams(bu), ...source, ...filters, asOfDate, top: RETURNABLE_TOP },
        { signal },
      );
      return lines.map((line) => ({ ...line, Qty: null }));
    },
    placeholderData: keepPreviousData,
  });
}

export interface SaveReturnInput {
  values: ReturnFormValues;
  withGrn: boolean;
  saved?: PurchaseReturnHeaderDto;
}

export const useSaveReturn = () =>
  useUnitMutation((bu, { values, withGrn, saved }: SaveReturnInput) =>
    post<PurchaseReturnSavedDto>(
      PURCHASE_RETURN_API.save,
      toReturnRequest(bu, values, withGrn, saved),
    ),
  );

const useReturnAction = (url: string) =>
  useUnitMutation((bu, { id, reason = null }: { id: number; reason?: string | null }) =>
    post<PurchaseReturnSavedDto>(url, {
      AccountId: bu.accountId,
      BusinessUnitId: bu.businessUnitId,
      PurchaseReturnId: id,
      Reason: reason,
    }),
  );

export const useCancelReturn = () => useReturnAction(PURCHASE_RETURN_API.cancel);
export const useApproveReturn = () => useReturnAction(PURCHASE_RETURN_API.approve);
export const useRejectReturn = () => useReturnAction(PURCHASE_RETURN_API.reject);

export function useFetchReturnSheet() {
  const bu = useBu();
  return async (id: number): Promise<ReturnSheet> => {
    const [details, print] = await Promise.all([
      fetchDetails(bu, id),
      get<PurchaseReturnPrintDto>(PURCHASE_RETURN_API.print, { id, ...unitParams(bu) }),
    ]);
    return { details, print };
  };
}
