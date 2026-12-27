const base = '/SystemSetup/ConfigurationSetup';

export const CATEGORY_LOCATION = '/SystemSetup/Category';

export const CATEGORY_API = {
  list: `${base}/GetCategoryList`,
  stats: `${base}/GetCategoryStats`,
  create: `${base}/CreateCategory`,
  edit: `${base}/EditCategory`,
  toggleStatus: `${base}/ToggleCategoryStatus`,
  remove: `${base}/DeleteCategory`,
};

export const CATEGORY_EXPORT_FILE = 'Category';

export const CATEGORY_CODE_LENGTH = 3;

export const CATEGORY_OPTIONS_SIZE = 2000;
