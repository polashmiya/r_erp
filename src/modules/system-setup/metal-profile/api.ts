import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
} from '@/kits/master-data';
import { ApiError, get, post } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { METAL_PROFILE_API } from './constants';
import type {
  MetalAttributeDto,
  MetalProfileCheckDto,
  MetalProfileDto,
  MetalProfileErrorsDto,
  MetalProfileFilterOptionsDto,
  MetalProfileFormValues,
  MetalProfileHistoryDto,
  MetalProfileListResultDto,
  MetalProfileLookupsDto,
  MetalProfileRequestDto,
} from './types';

const KEY = 'metal-profile';

export function throwProblems(error: unknown): never {
  const problems =
    error instanceof ApiError ? (error.data as MetalProfileErrorsDto | null)?.Errors : undefined;
  throw problems?.length ? new ApiError(problems.join(' ')) : error;
}

export function toMetalProfileRequest(
  bu: BusinessUnit,
  values: MetalProfileFormValues,
): MetalProfileRequestDto {
  return {
    AccountId: bu.accountId,
    BusinessUnitId: bu.businessUnitId,
    MetalTypeId: values.MetalTypeId ?? 0,
    UseAsItemTypeId: values.UseAsItemTypeId ?? 0,
    ProfileCode: values.ProfileCode?.trim() || null,
    KaratAttrId: values.KaratAttrId ?? null,
    GoldColorAttrId: values.GoldColorAttrId ?? null,
    GradeAttrId: values.GradeAttrId ?? null,
    AlloyAttrId: values.AlloyAttrId ?? null,
    OriginAttrId: values.OriginAttrId ?? null,
    ShapeAttrId: values.ShapeAttrId ?? null,
    ClarityAttrId: values.ClarityAttrId ?? null,
    ColorAttrId: values.ColorAttrId ?? null,
    StdPurity: values.StdPurity ?? null,
    MinPurity: values.MinPurity ?? null,
    MaxPurity: values.MaxPurity ?? null,
    SizeFromCt: values.SizeFromCt ?? null,
    SizeToCt: values.SizeToCt ?? null,
    MmFrom: values.MmFrom ?? null,
    MmTo: values.MmTo ?? null,
  };
}

export const metalProfileApi = (metalTypeId: number) =>
  createPagedList<MetalProfileDto>({
    key: `${KEY}-${metalTypeId}`,
    list: (bu, { filters, ...query }, signal) =>
      get<MetalProfileListResultDto>(
        METAL_PROFILE_API.list,
        { ...unitParams(bu), ...query, ...filters, metalTypeId },
        { signal },
      ),
    counts: async (bu) => {
      const query = { metalTypeId, status: 'active', page: 1, pageSize: 1 };
      const { TotalCount: active, TypeTotalCount: all } = await get<MetalProfileListResultDto>(
        METAL_PROFILE_API.list,
        { ...unitParams(bu), ...query },
      );
      return { all, active, inactive: all - active };
    },
    setStatus: (bu, { row, isActive }) =>
      post(METAL_PROFILE_API.toggleStatus, undefined, {
        params: { id: row.ProfileId, ...unitParams(bu), isActive },
      }).catch(throwProblems),
    remove: (bu, row) =>
      post(METAL_PROFILE_API.remove, undefined, {
        params: { id: row.ProfileId, ...unitParams(bu) },
      }),
  });

export const useSaveMetalProfile = () =>
  useUnitMutation((bu, { row, values }: SaveInput<MetalProfileDto, MetalProfileFormValues>) =>
    post<MetalProfileDto>(
      row ? METAL_PROFILE_API.edit : METAL_PROFILE_API.create,
      toMetalProfileRequest(bu, values),
      row && { params: { id: row.ProfileId } },
    ).catch(throwProblems),
  );

export function useMetalProfileLookups() {
  const bu = useBu();
  return useQuery<MetalProfileLookupsDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'lookups'),
    queryFn: ({ signal }) =>
      get<MetalProfileLookupsDto>(METAL_PROFILE_API.lookups, unitParams(bu), { signal }),
  });
}

export function useUsedAttributes(metalTypeId?: number) {
  const bu = useBu();
  return useQuery<MetalAttributeDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'used-attributes', metalTypeId),
    queryFn: async ({ signal }) => {
      const { MetalTypeId: _, ...lists } = await get<MetalProfileFilterOptionsDto>(
        METAL_PROFILE_API.filterOptions,
        { ...unitParams(bu), metalTypeId },
        { signal },
      );
      return Object.values(lists).flat();
    },
    enabled: !!metalTypeId,
  });
}

export function useMetalProfile(id: number) {
  const bu = useBu();
  return useQuery<MetalProfileDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) =>
      get<MetalProfileDto>(METAL_PROFILE_API.details, { id, ...unitParams(bu) }, { signal }),
    gcTime: 0,
  });
}

export function useMetalProfileHistory(id?: number) {
  const bu = useBu();
  return useQuery<MetalProfileHistoryDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'history', id),
    queryFn: ({ signal }) =>
      get<MetalProfileHistoryDto[]>(
        METAL_PROFILE_API.history,
        { id, ...unitParams(bu) },
        { signal },
      ),
    enabled: !!id,
  });
}

export function useMetalProfileCheck(values?: MetalProfileFormValues, id?: number) {
  const bu = useBu();
  return useQuery<MetalProfileCheckDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'check', id, values),
    queryFn: ({ signal }) =>
      post<MetalProfileCheckDto>(METAL_PROFILE_API.check, toMetalProfileRequest(bu, values ?? {}), {
        params: { id },
        signal,
      }),
    placeholderData: keepPreviousData,
    gcTime: 0,
    enabled: !!values,
  });
}
