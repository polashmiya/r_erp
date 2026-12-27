const base = '/SystemSetup/ConfigurationSetup';

export const DEPARTMENT_LOCATION = '/SystemSetup/Department';

export const DEPARTMENT_API = {
  list: `${base}/GetDepartmentList`,
  stats: `${base}/GetDepartmentStats`,
  create: `${base}/CreateDepartment`,
  edit: `${base}/EditDepartment`,
  toggleStatus: `${base}/ToggleDepartmentStatus`,
  remove: `${base}/DeleteDepartment`,
};

export const DEPARTMENT_EXPORT_FILE = 'Department';

export const DEPARTMENT_OPTIONS_SIZE = 1000;
