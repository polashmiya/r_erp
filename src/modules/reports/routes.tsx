import type { RouteObject } from 'react-router';
import { analysisRoutes } from './analysis/routes';

export const reportsRoutes: RouteObject[] = [...analysisRoutes];
