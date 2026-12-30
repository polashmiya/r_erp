import { createBrowserRouter, redirect, type LoaderFunctionArgs } from 'react-router';
import { loginUrl, paths } from '@/config/paths';
import { authRoutes, clearSession, ensureSession } from '@/modules/auth';
import { dashboardRoutes } from '@/modules/dashboard';
import { accountsRoutes } from '@/modules/accounts';
import { inventoryRoutes } from '@/modules/inventory';
import { procurementRoutes } from '@/modules/procurement';
import { productionRoutes } from '@/modules/production';
import { profileRoutes } from '@/modules/profile';
import { reportsRoutes } from '@/modules/reports';
import { systemSetupRoutes } from '@/modules/system-setup';
import { setUnauthorizedHandler } from '@/shared/api';
import { isSignedIn, useSessionStore } from '@/shared/session';
import { FullPageLoader, RouteErrorResult } from '@/shared/ui';
import { lazyPage } from '@/shared/utils';
import { AppLayout } from './layouts/AppLayout';

async function requireSession({ request }: LoaderFunctionArgs) {
  if (await ensureSession()) return null;
  const url = new URL(request.url);
  throw redirect(loginUrl(`${url.pathname}${url.search}`));
}

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorResult />,
    hydrateFallbackElement: <FullPageLoader />,
    children: [
      ...authRoutes,
      {
        loader: requireSession,
        element: <AppLayout />,
        children: [
          ...dashboardRoutes,
          ...profileRoutes,
          ...procurementRoutes,
          ...inventoryRoutes,
          ...productionRoutes,
          ...accountsRoutes,
          ...reportsRoutes,
          ...systemSetupRoutes,
          {
            path: paths.accessDenied,
            lazy: lazyPage(() => import('./pages/AccessDeniedPage'), 'AccessDeniedPage'),
          },
          {
            path: '*',
            lazy: lazyPage(
              () => import('./pages/FeaturePlaceholderPage'),
              'FeaturePlaceholderPage',
            ),
          },
        ],
      },
    ],
  },
]);

setUnauthorizedHandler(() => {
  if (!isSignedIn(useSessionStore.getState())) return;
  clearSession();
  const { pathname, search } = router.state.location;
  void router.navigate(loginUrl(`${pathname}${search}`), { replace: true });
});
