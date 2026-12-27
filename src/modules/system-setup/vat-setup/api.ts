import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import {
  unitParams,
  unitQueryKey,
  type ClientListApi,
  type SaveApi,
  type SaveInput,
  type StatusInput,
} from '@/kits/master-data';
import { get, post, type ApiError } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { NO_SUPPLY_TYPE, VAT_API } from './constants';
import type {
  VatFormValues,
  VatSetupDto,
  VatSetupRequestDto,
  VatSupplyTypeDto,
  VatTransactionType,
} from './types';

const vatKey = (bu: BusinessUnit) => unitQueryKey(bu, 'vat');

export function toCreateRequest(bu: BusinessUnit, values: VatFormValues): VatSetupRequestDto {
  const supplyTypeFor = (type: VatTransactionType) =>
    values.TransactionType === type && values.SupplyTypeId
      ? String(values.SupplyTypeId)
      : NO_SUPPLY_TYPE;
  return {
    VatName: values.VatName.trim(),
    VatPercentage: values.VatPercentage ?? 0,
    PurchaseSupplyTypeID: supplyTypeFor('Purchase'),
    SalesSupplyTypeID: supplyTypeFor('Sales'),
    IsActive: true,
    AccountID: bu.accountId,
    BusinessUnitID: bu.businessUnitId,
  };
}

export function toEditRequest(
  bu: BusinessUnit,
  row: VatSetupDto,
  changes: Partial<Pick<VatSetupRequestDto, 'VatName' | 'IsActive'>>,
): VatSetupRequestDto {
  return {
    VatName: (changes.VatName ?? row.VatName).trim(),
    VatPercentage: row.VatPercentage,
    PurchaseSupplyTypeID: row.PurchaseSupplyTypeID,
    SalesSupplyTypeID: row.SalesSupplyTypeID,
    IsActive: changes.IsActive ?? row.IsActive,
    AccountID: bu.accountId,
    BusinessUnitID: bu.businessUnitId,
  };
}

export const supplyTypeOf = (row: VatSetupDto) =>
  Number(
    row.SalesSupplyTypeID === NO_SUPPLY_TYPE ? row.PurchaseSupplyTypeID : row.SalesSupplyTypeID,
  );

function useVatList() {
  const bu = useBu();
  return useQuery<VatSetupDto[], ApiError>({
    queryKey: vatKey(bu),
    queryFn: ({ signal }) => get<VatSetupDto[]>(VAT_API.list, unitParams(bu), { signal }),
  });
}

function useSaveVat() {
  const bu = useBu();
  const client = useQueryClient();
  return useMutation<VatSetupDto, ApiError, SaveInput<VatSetupDto, VatFormValues>>({
    mutationFn: ({ row, values }) =>
      row
        ? post<VatSetupDto>(
            VAT_API.edit(row.VatID),
            toEditRequest(bu, row, { VatName: values.VatName }),
          )
        : post<VatSetupDto>(VAT_API.create, toCreateRequest(bu, values)),
    onSuccess: () => client.invalidateQueries({ queryKey: vatKey(bu) }),
  });
}

function useSetVatStatus() {
  const bu = useBu();
  const client = useQueryClient();
  return useMutation<VatSetupDto, ApiError, StatusInput<VatSetupDto>>({
    mutationFn: ({ row, isActive }) =>
      post<VatSetupDto>(VAT_API.edit(row.VatID), toEditRequest(bu, row, { IsActive: isActive })),
    onSuccess: () => client.invalidateQueries({ queryKey: vatKey(bu) }),
  });
}

export const vatApi: ClientListApi<VatSetupDto> & SaveApi<VatSetupDto, VatFormValues> = {
  mode: 'client',
  useList: useVatList,
  useSave: useSaveVat,
  useSetStatus: useSetVatStatus,
  useDelete: () => null,
};

export function useSupplyTypeOptions(transactionType?: VatTransactionType) {
  return useQuery<LookupItem[], ApiError>({
    queryKey: ['vat-supply-type', transactionType],
    queryFn: async ({ signal }) =>
      toItems(
        await get<VatSupplyTypeDto[]>(
          VAT_API.supplyTypes,
          { applicableTransactionType: transactionType },
          { signal },
        ),
        (row) => row.SupplyTypeId,
        (row) => row.SupplyTypeName,
      ),
    enabled: !!transactionType,
  });
}
