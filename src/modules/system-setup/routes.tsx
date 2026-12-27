import type { RouteObject } from 'react-router';
import { businessConfigRoutes } from './business-config/routes';
import { categoryRoutes } from './category/routes';
import { counterMessageRoutes } from './counter-message/routes';
import { customerGroupRoutes } from './customer-group/routes';
import { customerProfileRoutes } from './customer-profile/routes';
import { databaseBackupRoutes } from './database-backup/routes';
import { departmentRoutes } from './department/routes';
import { itemProfileRoutes } from './item-profile/routes';
import { locationRoutes } from './location/routes';
import { locationGroupRoutes } from './location-group/routes';
import { metalProfileRoutes } from './metal-profile/routes';
import { minorCategoryRoutes } from './minor-category/routes';
import { posCounterRoutes } from './pos-counter/routes';
import { subCategoryRoutes } from './sub-category/routes';
import { supplierGroupRoutes } from './supplier-group/routes';
import { supplierProfileRoutes } from './supplier-profile/routes';
import { userRoutes } from './user/routes';
import { userActivityRoutes } from './user-activity/routes';
import { userRoleRoutes } from './user-role/routes';
import { vatSetupRoutes } from './vat-setup/routes';
import { walletRoutes } from './wallet/routes';
import { uomRoutes } from './unit-of-measurement/routes';

export const systemSetupRoutes: RouteObject[] = [
  ...businessConfigRoutes,
  ...categoryRoutes,
  ...counterMessageRoutes,
  ...customerGroupRoutes,
  ...customerProfileRoutes,
  ...databaseBackupRoutes,
  ...departmentRoutes,
  ...itemProfileRoutes,
  ...locationRoutes,
  ...locationGroupRoutes,
  ...metalProfileRoutes,
  ...minorCategoryRoutes,
  ...posCounterRoutes,
  ...subCategoryRoutes,
  ...supplierGroupRoutes,
  ...supplierProfileRoutes,
  ...userRoutes,
  ...userActivityRoutes,
  ...userRoleRoutes,
  ...vatSetupRoutes,
  ...walletRoutes,
  ...uomRoutes,
];
