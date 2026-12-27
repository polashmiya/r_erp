export const USER_ACTIVITY_LOCATION = '/SystemSetup/UserActivity/Index';

export const USER_ACTIVITY_API = {
  report: '/Reports/GetUserActivityLogReport',
  users: '/Reports/GetActivityUserList',
};

export const ACTIVITY_EVENTS = [
  'Create',
  'Edit',
  'Delete',
  'View',
  'Export',
  'Print',
  'Login',
  'Logout',
  'Approve',
  'Reject',
];

export const ACTIVITY_TOP_COUNT = 7;

export const ACTIVITY_EXPORT_PAGE_SIZE = 1000;

export const ACTIVITY_EXPORT_FILE = 'UserActivity';
