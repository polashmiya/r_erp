import { redirect, type LoaderFunctionArgs, type RouteObject } from 'react-router';
import { paths, safeReturnUrl } from '@/config/paths';
import { lazyPage } from '@/shared/utils';
import { ensureSession } from './session';

async function guestOnly({ request }: LoaderFunctionArgs) {
  if (!(await ensureSession())) return null;
  throw redirect(safeReturnUrl(new URL(request.url).searchParams.get('returnUrl')));
}

export const authRoutes: RouteObject[] = [
  {
    path: paths.login,
    loader: guestOnly,
    lazy: lazyPage(() => import('./pages/LoginPage'), 'LoginPage'),
  },
  {
    path: paths.changePassword,
    loader: async () => ({ signedIn: await ensureSession() }),
    lazy: lazyPage(() => import('./pages/ChangePasswordPage'), 'ChangePasswordPage'),
  },
  {
    path: paths.forgotPassword,
    lazy: lazyPage(() => import('./pages/ForgotPasswordPage'), 'ForgotPasswordPage'),
  },
  {
    path: paths.resetPassword,
    lazy: lazyPage(() => import('./pages/ResetPasswordPage'), 'ResetPasswordPage'),
  },
];
