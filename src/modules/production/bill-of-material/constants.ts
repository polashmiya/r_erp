export const BOM_LOCATION = '/Production/BillOfMaterial';
export const BOM_CREATE = '/Production/BillOfMaterialCreate';
export const BOM_EDIT = '/Production/BillOfMaterialEdit';
export const BOM_VIEW = '/Production/BillOfMaterialView';

export const bomEditPath = (id: number) => `${BOM_EDIT}?id=${id}`;
export const bomViewPath = (id: number) => `${BOM_VIEW}?id=${id}`;
export const bomCopyPath = (id: number) => `${BOM_CREATE}?copyFrom=${id}`;

export const BOM_API = {
  settings: '/Production/GetBomSettings',
  stats: '/Production/GetBomStats',
  list: '/Production/GetBomList',
  details: '/Production/GetBomById',
  preview: '/Production/PreviewBom',
  create: '/Production/CreateBom',
  edit: '/Production/EditBom',
  setDefault: '/Production/SetBomDefault',
  toggleStatus: '/Production/ToggleBomStatus',
  remove: '/Production/DeleteBom',
  designs: '/Production/GetBomDesignList',
  itemTypes: '/Production/GetBomItemTypeList',
  items: '/Production/GetBomTargetItemList',
  materials: '/Production/SearchBomMaterials',
  outputItems: '/Production/SearchBomOutputItems',
  heads: '/Production/GetBomOverheadHeadList',
};

export const TARGET_TYPES = ['Design', 'Item'] as const;
export const OUTPUT_TYPES = ['Wastage', 'Scrap', 'ByProduct'] as const;
export const BASES = ['Unit', 'Lot', 'GrossGram', 'NetGram', 'StonePiece', 'PctMaterial'] as const;

export const BOM_NAME_MAX = 150;
export const BOM_DECIMALS = 4;
export const WEIGHT_DECIMALS = 3;
export const PERCENT_MAX = 100;
export const DESIGN_LOT_UNIT = 'PCS';
export const SHORT_UNITS: Record<string, string> = { gram: 'g', carat: 'ct' };

export const BOM_EXPORT_FILE = 'BillOfMaterials';
