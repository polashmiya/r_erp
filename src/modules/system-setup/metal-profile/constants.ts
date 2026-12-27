export const METAL_PROFILE_LOCATION = '/SystemSetup/MetalProfile';
export const METAL_PROFILE_CREATE = '/SystemSetup/MetalProfileCreate';
export const METAL_PROFILE_EDIT = '/SystemSetup/MetalProfileEdit';

export const metalProfileListPath = (metalTypeId: number, search = '') =>
  `${METAL_PROFILE_LOCATION}?${new URLSearchParams({ metalTypeId: String(metalTypeId), q: search })}`;
export const metalProfileCreatePath = (metalTypeId: number) =>
  `${METAL_PROFILE_CREATE}?metalTypeId=${metalTypeId}`;
export const metalProfileEditPath = (id: number) => `${METAL_PROFILE_EDIT}?id=${id}`;

export const METAL_PROFILE_API = {
  lookups: '/SystemSetup/GetMetalProfileLookups',
  list: '/SystemSetup/GetMetalProfileList',
  filterOptions: '/SystemSetup/GetMetalProfileFilterOptions',
  details: '/SystemSetup/GetMetalProfileById',
  history: '/SystemSetup/GetMetalProfileHistory',
  check: '/SystemSetup/CheckMetalProfile',
  create: '/SystemSetup/CreateMetalProfile',
  edit: '/SystemSetup/EditMetalProfile',
  toggleStatus: '/SystemSetup/ToggleMetalProfileStatus',
  remove: '/SystemSetup/DeleteMetalProfile',
};

export const METAL_PROFILE_EXPORT_FILE = 'Metal_Profile';

export const PROFILE_CODE_MAX_LENGTH = 20;
export const MAX_PURITY = 100;
export const PURITY_SPREAD = 0.5;
export const RANGE_DECIMALS = 4;
export const RAW_MATERIAL_ID = 2;
