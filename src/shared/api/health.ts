import { useQuery } from '@tanstack/react-query';
import { appConfig } from '@/config/app.config';
import { http } from './http';
import { HEALTH_URL } from './urls';

export function useApiHealth() {
  const query = useQuery({
    queryKey: ['api-health'],
    queryFn: () => http.get(HEALTH_URL, { allowUnauthorized: true }).then(() => true),
    refetchInterval: appConfig.healthCheckMs,
    retry: false,
  });
  return { online: !query.isError, checking: query.isPending };
}
