import type { AppResources } from '@/shared/i18n';
import { billOfMaterialResources } from './bill-of-material/i18n';
import { catalogDesignResources } from './catalog-design/i18n';

const features = [catalogDesignResources, billOfMaterialResources];

export const productionResources: AppResources = {
  en: Object.assign({}, ...features.map((feature) => feature.en)),
  bn: Object.assign({}, ...features.map((feature) => feature.bn)),
};
