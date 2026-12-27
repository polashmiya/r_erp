export const WALLET_LOCATION = '/POS/WalletSetup';
export const WALLET_CREATE = '/POS/WalletCreate';
export const WALLET_EDIT = '/POS/WalletEdit';
export const WALLET_VIEW = '/POS/WalletView';

export const walletEditPath = (id: number) => `${WALLET_EDIT}?id=${id}`;
export const walletViewPath = (id: number) => `${WALLET_VIEW}?id=${id}`;
export const walletCopyPath = (id: number) => `${WALLET_CREATE}?copyFrom=${id}`;

const base = '/SystemSetup/Wallet';

export const WALLET_API = {
  list: `${base}/GetWalletList`,
  stats: `${base}/GetWalletStats`,
  details: `${base}/GetWalletById`,
  types: `${base}/GetWalletTypeList`,
  bankAccounts: `${base}/GetWalletBankAccountList`,
  branches: `${base}/GetWalletBranchList`,
  creators: `${base}/GetWalletCreatedByList`,
  create: `${base}/CreateWallet`,
  edit: `${base}/EditWallet`,
  toggleStatus: `${base}/ToggleWalletStatus`,
  upload: `${base}/UploadWalletAttachment`,
  removeFile: `${base}/RemoveWalletAttachment`,
  download: `${base}/DownloadWalletAttachment`,
};

export const WALLET_EXPORT_FILE = 'Wallet';

export const WALLET_NAME_MAX = 100;
export const WALLET_CODE_MAX = 20;
export const WALLET_REMARKS_MAX = 500;
export const WALLET_REMARKS_ROWS = 4;
export const WALLET_FILE_ACCEPT = '.pdf,.png,.jpg,.jpeg';

export const ROUNDING_TYPES = ['Actual', 'Round', 'Ceiling', 'Floor'] as const;
