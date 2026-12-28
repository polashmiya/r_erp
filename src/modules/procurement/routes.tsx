import type { RouteObject } from 'react-router';
import { purchaseReceiveRoutes } from './purchase-receive/routes';
import { purchaseReturnRoutes } from './purchase-return/routes';

export const procurementRoutes: RouteObject[] = [...purchaseReceiveRoutes, ...purchaseReturnRoutes];
