export const LEDGER_API = { party: '/Reports/GetPartyLedgerReport' };

export const LEDGER = {
  customer: 1,
  supplier: 2,
  account: 4,
  bank: 8,
  partnersOfAccount: 9,
} as const;

export const LEDGER_EXPORT_FILE = 'Ledger';
export const OPENING_TEXT = 'opening balance';
