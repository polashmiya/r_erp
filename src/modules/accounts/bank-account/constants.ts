const base = '/Accounts';

export const BANK_ACCOUNT_LOCATION = `${base}/BankAccountSetup`;
export const BANK_ACCOUNT_CREATE = `${base}/BankAccountCreate`;
export const BANK_ACCOUNT_EDIT = `${base}/BankAccountEdit`;
export const BANK_ACCOUNT_VIEW = `${base}/BankAccountView`;

export const bankAccountEditPath = (id: number) => `${BANK_ACCOUNT_EDIT}?id=${id}`;
export const bankAccountViewPath = (id: number) => `${BANK_ACCOUNT_VIEW}?id=${id}`;

export const BANK_ACCOUNT_API = {
  list: `${base}/GetBankAccountList`,
  byId: `${base}/GetBankAccountById`,
  statement: `${base}/GetBankAccountDetails`,
  banks: `${base}/GetBankList`,
  branches: `${base}/GetBankBranchList`,
  types: `${base}/GetBankAccountTypeList`,
  ledgers: `${base}/GetChartOfAccountList`,
  create: `${base}/CreateBankAccount`,
  edit: `${base}/EditBankAccount`,
  createBranch: `${base}/CreateBankBranch`,
};

export const OVERDRAFT_TYPE = 8;

export const BANK_ACCOUNT_EXPORT_FILE = 'BankAccounts';

export const BANK_TEXT_MAX = 100;
