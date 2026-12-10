import type { ReactNode } from 'react';
import { useMatches } from 'react-router';
import { findAccess, useSessionStore } from '@/shared/session';
import { ForbiddenResult } from '@/shared/ui';
import { routeFeature } from '../route-handle';

export function FeatureGate({ children }: { children: ReactNode }) {
  const matches = useMatches();
  const access = useSessionStore((s) => s.access);
  const handle = routeFeature(matches);

  if (!handle?.feature) return children;
  const flags = findAccess(access, handle.feature);
  const allowed = !!flags?.view && (!handle.action || flags[handle.action]);
  return allowed ? children : <ForbiddenResult />;
}
