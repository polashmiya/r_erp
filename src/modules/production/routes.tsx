import type { RouteObject } from 'react-router';
import { billOfMaterialRoutes } from './bill-of-material/routes';
import { catalogDesignRoutes } from './catalog-design/routes';

export const productionRoutes: RouteObject[] = [...catalogDesignRoutes, ...billOfMaterialRoutes];
