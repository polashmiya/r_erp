import { QueryClient } from '@tanstack/react-query';
import { appConfig } from '@/config/app.config';
import { ApiError } from './errors';

const NO_RETRY = [401, 403, 404];

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: appConfig.staleTime,
      refetchOnWindowFocus: false,
      retry: (count, error) =>
        count < 1 && !(error instanceof ApiError && NO_RETRY.includes(error.status)),
    },
    mutations: { retry: false },
  },
});
