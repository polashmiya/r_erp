export const USER_ROLE_ROOT = '/SystemSetup/UserRole';
export const USER_ROLE_LOCATION = `${USER_ROLE_ROOT}/Index`;
export const USER_ROLE_CREATE = `${USER_ROLE_ROOT}/Create`;
export const USER_ROLE_EDIT = `${USER_ROLE_ROOT}/Edit/:id`;
export const USER_ROLE_ASSIGN = `${USER_ROLE_ROOT}/AssignUsers/:id`;

export const roleEditPath = (id: number) => `${USER_ROLE_ROOT}/Edit/${id}`;
export const roleAssignPath = (id: number) => `${USER_ROLE_ROOT}/AssignUsers/${id}`;

export const USER_ROLE_API = {
  list: `${USER_ROLE_ROOT}/GetAllRole`,
  details: `${USER_ROLE_ROOT}/GetRoleById`,
  permissions: `${USER_ROLE_ROOT}/GetPermissionDetailsByRoleId`,
  create: `${USER_ROLE_ROOT}/CreateRoleWithPermissions`,
  edit: `${USER_ROLE_ROOT}/EditRoleWithPermissions`,
  members: `${USER_ROLE_ROOT}/GetPreviousUsersByRoleId`,
  users: `${USER_ROLE_ROOT}/GetAllUsers`,
  assign: `${USER_ROLE_ROOT}/AddRoleToUser`,
};

export const NEW_ROLE_ID = 0;

export const USER_ROLE_EXPORT_FILE = 'User_Role';

export const ROLE_NAME_MAX_LENGTH = 100;

export const ROLE_MEMBERS_PAGE_SIZE = 10;
