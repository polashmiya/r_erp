const base = '/SystemSetup/Location';

export const LOCATION_LOCATION = base;

export const LOCATION_API = {
  list: `${base}/GetLocationList`,
  options: `${base}/GetLocationDDL`,
  create: `${base}/CreateLocation`,
  edit: `${base}/EditLocation`,
  toggleStatus: `${base}/ToggleLocationStatus`,
  branches: '/Reports/GetBranchListByUserPermission',
  warehouses: '/Reports/GetWarehouseListByUserPermission',
};

export const LOCATION_EXPORT_FILE = 'Location';

export const LOCATION_MAX_LENGTH = { name: 100, remarks: 500 };
