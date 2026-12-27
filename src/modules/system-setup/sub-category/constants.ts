const base = '/SystemSetup/ConfigurationSetup';

export const SUB_CATEGORY_LOCATION = '/SystemSetup/SubCategory';

export const SUB_CATEGORY_API = {
  list: `${base}/GetSubCategoryList`,
  stats: `${base}/GetSubCategoryStats`,
  create: `${base}/CreateSubCategory`,
  edit: `${base}/EditSubCategory`,
  toggleStatus: `${base}/ToggleSubCategoryStatus`,
  remove: `${base}/DeleteSubCategory`,
};

export const SUB_CATEGORY_EXPORT_FILE = 'SubCategory';

export const SUB_CATEGORY_OPTIONS_SIZE = 2000;
