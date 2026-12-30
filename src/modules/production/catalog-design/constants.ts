import { paths } from '@/config/paths';

export const CATALOG_DESIGN_LOCATION = '/Production/CatalogDesign';
export const DESIGN_CREATE = '/Production/CatalogDesignCreate';

export const designEditPath = (id: number) => `${paths.catalogDesignEdit}?id=${id}`;
export const designCopyPath = (id: number) => `${DESIGN_CREATE}?copyFrom=${id}`;

export const DESIGN_API = {
  list: '/Production/GetDesignList',
  stats: '/Production/GetDesignStats',
  details: '/Production/GetDesignById',
  settings: '/Production/GetDesignSettings',
  create: '/Production/CreateDesign',
  edit: '/Production/EditDesign',
  toggleStatus: '/Production/ToggleDesignStatus',
  remove: '/Production/DeleteDesign',
  uploadImage: '/Production/UploadDesignImage',
  removeImage: '/Production/RemoveDesignImage',
  checkCode: '/Production/CheckDesignCode',
  nextCode: '/Production/GetNextDesignCode',
  categories: '/Production/GetItemCategoryList',
  subCategories: '/Production/GetItemSubCategoryList',
  minorCategories: '/Production/GetItemMinorCategoryList',
  metals: '/Production/GetMetalList',
  validateImport: '/Production/ValidateDesignImport',
  import: '/Production/ImportDesigns',
};

export const CODE_MIN = 3;
export const CODE_MAX = 16;
export const NAME_MAX = 60;
export const NOTES_MAX = 500;
export const CODE_CHECK_DELAY = 400;

export const GRAMS_PER_CARAT = 0.2;
export const CENTS_PER_CARAT = 100;
export const WEIGHT_DECIMALS = { g: 3, cent: 3, ct: 5 } as const;

export const DESIGN_EXPORT_FILE = 'Design';
export const DESIGN_TEMPLATE_FILE = 'Design_Import_Template';
export const IMPORT_ACCEPT = '.xlsx,.csv';
export const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp';
export const IMPORT_COLUMNS = {
  DesignCode: 'catalogDesign.code',
  DesignName: 'catalogDesign.name',
  ItemCategory: 'catalogDesign.category',
  ItemSubCategory: 'catalogDesign.subCategory',
  ItemMinorCategory: 'catalogDesign.minorCategory',
  RequiredMetals: 'catalogDesign.metals',
  Status: 'master.colStatus',
  SpecificationNotes: 'catalogDesign.notes',
} as const;
