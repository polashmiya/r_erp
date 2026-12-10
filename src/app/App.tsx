import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router/dom';
import { paths } from '@/config/paths';
import { queryClient } from '@/shared/api';
import { UiProvider } from '@/shared/ui';
import { router } from './router';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UiProvider homePath={paths.home} routes={router.routes}>
        <RouterProvider router={router} />
      </UiProvider>
    </QueryClientProvider>
  );
}
