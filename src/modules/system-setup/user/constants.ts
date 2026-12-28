export const USER_ROOT = '/SystemSetup/User';
export const USER_LOCATION = `${USER_ROOT}/Index`;
export const USER_CREATE = `${USER_ROOT}/Create`;
export const USER_EDIT = `${USER_ROOT}/Edit/:id`;

export const userEditPath = (id: number) => `${USER_ROOT}/Edit/${id}`;

export const USER_API = {
  list: `${USER_ROOT}/GetUsers`,
  summary: `${USER_ROOT}/GetUserSummary`,
  details: `${USER_ROOT}/GetUserById`,
  create: `${USER_ROOT}/CreateUser`,
  edit: `${USER_ROOT}/UpdateUser`,
  setActive: `${USER_ROOT}/UserActiveInActiveBulk`,
  setLock: `${USER_ROOT}/UserLockUnLockBulk`,
  resetPassword: `${USER_ROOT}/ResetPassword`,
  scopeTree: `${USER_ROOT}/GetAccessScopeTree`,
  scopeHistory: `${USER_ROOT}/GetAccessScopeHistory`,
};

export const USER_EXPORT_FILE = 'User';

export const LOCKED = 'locked';

export const USER_MAX_LENGTH = { loginId: 100, email: 256, firstName: 200 };

export const LOGIN_ID_PATTERN = /^\S{3,}$/;
export const LOGIN_ID_PREFIX = 'EMP-RAN';
export const LOGIN_ID_TIME = 'DDHHmmss';

export const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const SCOPE_HISTORY_PAGE_SIZE = 10;
export const SCOPE_HISTORY_TABLE = `${USER_ROOT}/ScopeHistory`;
