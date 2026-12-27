import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ClientListApi, SaveApi, SaveInput, StatusInput } from '@/kits/master-data';
import { get, post, type ApiError } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { UOM_API } from './constants';
import type { UomDto, UomFormValues, UomRequestDto } from './types';

const uomKey = (bu: BusinessUnit) => [bu.accountId, bu.businessUnitId, 'uom'] as const;

const NEW_UOM: Omit<UomRequestDto, 'AccountID' | 'BranchID'> = {
  UomCode: '',
  UomName: '',
  UomDescription: null,
  IsDecimalAllowed: false,
  IsActive: true,
};

export function toUomRequest(
  bu: BusinessUnit,
  row: UomDto | undefined,
  changes: Partial<UomFormValues & Pick<UomRequestDto, 'IsActive'>>,
): UomRequestDto {
  const loaded = row
    ? {
        UomCode: row.UomCode,
        UomName: row.UomName,
        UomDescription: row.UomDescription,
        IsDecimalAllowed: row.IsDecimalAllowed,
        IsActive: row.IsActive,
      }
    : NEW_UOM;
  const record = { ...loaded, ...changes };
  return {
    UomCode: record.UomCode.trim().toUpperCase(),
    UomName: record.UomName.trim(),
    UomDescription: record.UomDescription?.trim() || null,
    IsDecimalAllowed: !!record.IsDecimalAllowed,
    IsActive: record.IsActive,
    AccountID: bu.accountId,
    BranchID: bu.businessUnitId,
  };
}

function useUomList() {
  const bu = useBu();
  return useQuery<UomDto[], ApiError>({
    queryKey: uomKey(bu),
    queryFn: ({ signal }) =>
      get<UomDto[]>(
        UOM_API.list,
        { accountId: bu.accountId, branchId: bu.businessUnitId },
        { signal },
      ),
  });
}

function useSaveUom() {
  const bu = useBu();
  const client = useQueryClient();
  return useMutation<UomDto, ApiError, SaveInput<UomDto, UomFormValues>>({
    mutationFn: ({ row, values }) => {
      const body = toUomRequest(bu, row, values);
      return row ? post<UomDto>(UOM_API.edit(row.UomID), body) : post<UomDto>(UOM_API.create, body);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: uomKey(bu) }),
  });
}

function useSetUomStatus() {
  const bu = useBu();
  const client = useQueryClient();
  return useMutation<UomDto, ApiError, StatusInput<UomDto>>({
    mutationFn: ({ row, isActive }) =>
      post<UomDto>(UOM_API.edit(row.UomID), toUomRequest(bu, row, { IsActive: isActive })),
    onSuccess: () => client.invalidateQueries({ queryKey: uomKey(bu) }),
  });
}

export const uomApi: ClientListApi<UomDto> & SaveApi<UomDto, UomFormValues> = {
  mode: 'client',
  useList: useUomList,
  useSave: useSaveUom,
  useSetStatus: useSetUomStatus,
  useDelete: () => null,
};
