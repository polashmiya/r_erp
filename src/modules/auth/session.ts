import { appConfig } from '@/config/app.config';
import { antiforgery, isApiError, queryClient } from '@/shared/api';
import { isSignedIn, useSessionStore, type BusinessUnit } from '@/shared/session';
import { authApi } from './api';

const boot = { allowUnauthorized: true };

let loading: Promise<boolean> | null = null;

async function loadSession(): Promise<boolean> {
  try {
    const me = await authApi.me(boot);
    const [menu, scopes] = await Promise.all([authApi.menu(boot), authApi.scopes(boot)]);
    useSessionStore.getState().setSession({ me, menu, scopes });
    return true;
  } catch (error) {
    if (isApiError(error, 401)) return false;
    throw error;
  }
}

export function ensureSession(): Promise<boolean> {
  if (isSignedIn(useSessionStore.getState())) return Promise.resolve(true);
  loading ??= loadSession().finally(() => {
    loading = null;
  });
  return loading;
}

export async function startSession(): Promise<boolean> {
  await antiforgery.refresh();
  return ensureSession();
}

export function clearSession() {
  queryClient.clear();
  antiforgery.clear();
  useSessionStore.getState().clear();
}

export async function signOut() {
  await authApi.logout().catch(() => undefined);
  clearSession();
}

export async function switchBusinessUnit(unit: BusinessUnit) {
  if (appConfig.switchBusinessUnitOnServer) {
    await authApi.switchBusinessUnit({
      AccountId: unit.accountId,
      BusinessUnitId: unit.businessUnitId,
    });
    await antiforgery.refresh();
  }
  const menu = await authApi.menu();
  queryClient.clear();
  const store = useSessionStore.getState();
  store.selectUnit(unit);
  store.setMenu(menu);
}
