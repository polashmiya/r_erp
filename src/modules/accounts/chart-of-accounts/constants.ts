export const CHART_LOCATION = '/Accounts/ChartOfAccountsSetup';

export const CHART_API = {
  tree: '/Accounts/GetExpenseHeadLandingPasignation',
  saveClass: '/Accounts/CreateEditClass',
  createCategory: '/Accounts/CreateChartofAccCategory',
  editCategory: '/Accounts/EditChartofAccCategory',
  createAccount: '/Accounts/CreateExpenseIncomeHead',
  editAccount: '/Accounts/EditExpenseHead',
  categoryStatus: '/Accounts/SetChartOfAccCategoryStatusActiveOrInactive',
  accountStatus: '/Accounts/SetChartOfAccountStatusActiveOrInactive',
  removeAccount: '/Accounts/DeleteChartOfAccount',
  removeParent: '/Accounts/DeleteClassAndCategoryOfChartofAccounts',
};

export const INVENTORY_CATEGORY = 4;
export const BANK_CATEGORIES = [28, 34];

export const CHART_TYPES = ['group', 'class', 'category', 'account'] as const;
export const CHART_EXPORT_FILE = 'ChartOfAccounts';
export const EXPORT_INDENT = '    ';
