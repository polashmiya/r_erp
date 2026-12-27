const base = '/SystemSetup/ConfigurationSetup';

export const MINOR_CATEGORY_LOCATION = '/SystemSetup/MinorCategory';

export const MINOR_CATEGORY_API = {
  list: `${base}/GetMinorCategoryList`,
  stats: `${base}/GetMinorCategoryStats`,
  create: `${base}/CreateMinorCategory`,
  edit: `${base}/EditMinorCategory`,
  toggleStatus: `${base}/ToggleMinorCategoryStatus`,
  remove: `${base}/DeleteMinorCategory`,
};

export const MINOR_CATEGORY_EXPORT_FILE = 'MinorCategory';

export const MINOR_CATEGORY_OPTIONS_SIZE = 2000;
