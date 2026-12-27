const base = '/SystemSetup/PartnerGroup';

export const SUPPLIER_GROUP_LOCATION = '/SystemSetup/SupplierGroup';

export const SUPPLIER_GROUP_API = {
  list: `${base}/GetSupplierGroupList`,
  stats: `${base}/GetSupplierGroupStats`,
  options: `${base}/GetSupplierGroupLookup`,
  create: `${base}/CreateSupplierGroup`,
  edit: `${base}/EditSupplierGroup`,
  toggleStatus: `${base}/ToggleSupplierGroupStatus`,
  remove: `${base}/DeleteSupplierGroup`,
};

export const SUPPLIER_GROUP_EXPORT_FILE = 'Supplier_Group';

export const SUPPLIER_GROUP_NAME_LENGTH = 250;
