import { useQuery } from '@tanstack/react-query';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { get, type ApiError } from '@/shared/api';
import { useBu } from '@/shared/session';
import { BUSINESS_CONFIG_API } from './constants';
import type { BusinessConfigDto } from './types';

export function useBusinessConfig() {
  const bu = useBu();
  return useQuery<BusinessConfigDto, ApiError>({
    queryKey: unitQueryKey(bu, 'business-config'),
    queryFn: ({ signal }) =>
      get<BusinessConfigDto>(BUSINESS_CONFIG_API.get, unitParams(bu), { signal }),
  });
}
