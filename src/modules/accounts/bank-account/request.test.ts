import { describe, expect, it } from 'vitest';
import { OVERDRAFT_TYPE } from './constants';
import { bankAccount, unit } from './fixtures';
import {
  ledgerOf,
  NEW_BANK_ACCOUNT,
  toBankAccountForm,
  toBankAccountRequest,
  toBranchRequest,
} from './request';

const overdraft = { BankAccountTypeId: OVERDRAFT_TYPE, ChartOfAccId: 12, LimitAmount: 5000 };

describe('toBankAccountRequest', () => {
  it('creates an account without a ledger, which the server makes', () => {
    const values = {
      ...NEW_BANK_ACCOUNT,
      BankAccHolderName: ' ZZT shop ',
      BankAccountNumber: ' 77 ',
      BankId: 5,
      BankBranchId: 51,
      BankAccountTypeId: 2,
      Signatory: ' ',
    };
    expect(toBankAccountRequest(unit, values)).toEqual({
      AccountId: 1,
      BusinessUnitId: 2,
      BankId: 5,
      BankBranchId: 51,
      BankAccountTypeId: 2,
      ChartOfAccId: 0,
      BankAccHolderName: 'ZZT shop',
      BankAccountNumber: '77',
      IsNonBankWallet: false,
      LimitAmount: 0,
      Signatory: null,
      IsActive: true,
    });
  });

  it('keeps the ledger, limit, wallet flag and status of a saved account', () => {
    const row = { ...bankAccount, LimitAmount: 300 };
    const values = { ...toBankAccountForm(row), ChartOfAccId: undefined, LimitAmount: null };
    expect(toBankAccountRequest(unit, values, row)).toMatchObject({
      ChartOfAccId: 700,
      LimitAmount: 300,
      IsNonBankWallet: true,
      IsActive: false,
    });
  });

  it('sends the chosen ledger and limit of an overdraft account', () => {
    const values = { ...toBankAccountForm(bankAccount), ...overdraft };
    expect(toBankAccountRequest(unit, values, bankAccount)).toMatchObject(overdraft);
  });
});

it('sends blank branch fields as null', () => {
  expect(
    toBranchRequest(5, { BankBranchName: ' ZZT east ', RoutingNo: '1', District: ' ' }),
  ).toEqual({
    BankId: 5,
    BankBranchName: 'ZZT east',
    BankBranchCode: null,
    District: null,
    RoutingNo: '1',
    BranchAddress: null,
  });
});

it('names a ledger by its code and name', () => {
  expect(ledgerOf(bankAccount)).toBe('010102099 · ZZT: 1000-1');
  expect(ledgerOf({ ...bankAccount, ChartOfAccCode: '', ChartOfAccName: '' })).toBe('');
});
