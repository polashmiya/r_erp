import { useMemo } from 'react';
import { findAccess, NO_ACCESS } from './permissions';
import { useSessionStore } from './session-store';
import type { BusinessUnit, FeatureAccess } from './types';

export function useBu(): BusinessUnit {
  const unit = useSessionStore((s) => s.unit);
  if (!unit) throw new Error('A business unit must be selected before loading data.');
  return unit;
}

export function usePermission(location: string): FeatureAccess {
  const access = useSessionStore((s) => s.access);
  return useMemo(() => findAccess(access, location) ?? NO_ACCESS, [access, location]);
}

export function useMe() {
  return useSessionStore((s) => s.me);
}
