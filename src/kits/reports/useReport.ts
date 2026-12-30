import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { unitQueryKey } from '@/kits/master-data';
import type { ApiError } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';

export function useReport<Values, Data>(
  key: string,
  load: (bu: BusinessUnit, values: Values, signal: AbortSignal) => Promise<Data>,
) {
  const bu = useBu();
  const [run, setRun] = useState<{ id: number; values: Values }>();
  const { data, error, isFetching, refetch } = useQuery<Data, ApiError>({
    queryKey: unitQueryKey(bu, 'report', key, run),
    queryFn: ({ signal }) => load(bu, run!.values, signal),
    enabled: !!run,
    gcTime: 0,
  });

  return {
    values: run?.values,
    data,
    error,
    isFetching,
    retry: () => void refetch(),
    view: (values: Values) => setRun((last) => ({ id: (last?.id ?? 0) + 1, values })),
    clear: () => setRun(undefined),
  };
}
