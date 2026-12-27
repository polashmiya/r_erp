const base = '/SystemSetup/LocationGroup';

export const LOCATION_GROUP_LOCATION = base;

export const LOCATION_GROUP_API = {
  list: `${base}/GetLocationGroupList`,
  options: `${base}/GetLocationGroupDDL`,
  types: `${base}/GetLocationTypeList`,
  create: `${base}/CreateLocationGroup`,
  edit: `${base}/EditLocationGroup`,
  toggleStatus: `${base}/ToggleLocationGroupStatus`,
};

export const LOCATION_GROUP_EXPORT_FILE = 'LocationGroup';

export const LOCATION_GROUP_MAX_LENGTH = { name: 100 };
