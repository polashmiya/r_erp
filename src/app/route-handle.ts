import type { UIMatch } from 'react-router';
import type { FeatureAccess } from '@/shared/session';

export interface RouteHandle {
  feature?: string;
  action?: Exclude<keyof FeatureAccess, 'view'>;
}

export function routeFeature(matches: UIMatch[]): RouteHandle | undefined {
  return matches
    .map((match) => match.handle as RouteHandle | undefined)
    .findLast((handle) => handle?.feature);
}
