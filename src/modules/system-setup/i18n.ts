import { mergeResources } from '@/shared/i18n';
import { businessConfigResources } from './business-config/i18n';
import { categoryResources } from './category/i18n';
import { counterMessageResources } from './counter-message/i18n';
import { customerGroupResources } from './customer-group/i18n';
import { customerProfileResources } from './customer-profile/i18n';
import { databaseBackupResources } from './database-backup/i18n';
import { departmentResources } from './department/i18n';
import { itemProfileResources } from './item-profile/i18n';
import { locationResources } from './location/i18n';
import { locationGroupResources } from './location-group/i18n';
import { metalProfileResources } from './metal-profile/i18n';
import { minorCategoryResources } from './minor-category/i18n';
import { posCounterResources } from './pos-counter/i18n';
import { subCategoryResources } from './sub-category/i18n';
import { supplierGroupResources } from './supplier-group/i18n';
import { supplierProfileResources } from './supplier-profile/i18n';
import { userResources } from './user/i18n';
import { userActivityResources } from './user-activity/i18n';
import { userRoleResources } from './user-role/i18n';
import { vatSetupResources } from './vat-setup/i18n';
import { walletResources } from './wallet/i18n';
import { uomResources } from './unit-of-measurement/i18n';

export const systemSetupResources = mergeResources(
  businessConfigResources,
  categoryResources,
  counterMessageResources,
  customerGroupResources,
  customerProfileResources,
  databaseBackupResources,
  departmentResources,
  itemProfileResources,
  locationResources,
  locationGroupResources,
  metalProfileResources,
  minorCategoryResources,
  posCounterResources,
  subCategoryResources,
  supplierGroupResources,
  supplierProfileResources,
  userResources,
  userActivityResources,
  userRoleResources,
  vatSetupResources,
  walletResources,
  uomResources,
);
