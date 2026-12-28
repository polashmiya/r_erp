import { mergeResources } from '@/shared/i18n';
import { purchaseReceiveResources } from './purchase-receive/i18n';
import { purchaseReturnResources } from './purchase-return/i18n';

export const procurementResources = mergeResources(
  purchaseReceiveResources,
  purchaseReturnResources,
);
