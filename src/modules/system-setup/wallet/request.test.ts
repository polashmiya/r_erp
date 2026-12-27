import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { NEW_WALLET, toWalletCopy, toWalletForm, toWalletRequest } from './request';
import type { WalletDto, WalletFormValues } from './types';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const values: WalletFormValues = {
  ...NEW_WALLET,
  WalletName: ' Test pay ',
  WalletTypeId: 2,
  CommissionPercentage: 1.5,
  BankAccountId: 9,
};

const row = {
  WalletId: 5,
  WalletName: 'Test pay',
  WalletCode: 'TP',
  WalletTypeId: 2,
  CommissionPercentage: 1.5,
  IsCash: false,
  BankAccountId: 9,
  BranchScope: 'multi',
  Branches: [
    { BranchId: 1, BranchCode: 'A', BranchName: 'Branch A' },
    { BranchId: 2, BranchCode: 'B', BranchName: 'Branch B' },
  ],
  DisplayOrder: 3,
  RoundingType: 'Floor',
  Remarks: '',
  IsActive: true,
} as WalletDto;

describe('toWalletRequest', () => {
  it('sends an empty code as null so the server makes one', () => {
    const request = toWalletRequest(bu, values);
    expect(request).toMatchObject({ WalletName: 'Test pay', WalletCode: null, BankAccountId: 9 });
  });

  it('drops the bank account of a cash wallet', () => {
    expect(toWalletRequest(bu, { ...values, IsCash: true }).BankAccountId).toBeNull();
  });

  it('names the branch scope after the number of branches', () => {
    const scopeOf = (scope: 'all' | 'selected', BranchIds: number[]) => {
      const request = toWalletRequest(bu, { ...values, scope, BranchIds });
      return [request.BranchScope, request.BranchIds];
    };
    expect(scopeOf('all', [1])).toEqual(['all', []]);
    expect(scopeOf('selected', [1])).toEqual(['single', [1]]);
    expect(scopeOf('selected', [1, 2])).toEqual(['multi', [1, 2]]);
  });
});

describe('wallet form values', () => {
  it('keeps the chosen branches of a saved wallet', () => {
    expect(toWalletForm(row)).toMatchObject({ scope: 'selected', BranchIds: [1, 2] });
  });

  it('copies the rules but not the name, code and order', () => {
    expect(toWalletCopy(row)).toMatchObject({
      WalletName: '',
      WalletCode: '',
      DisplayOrder: undefined,
      RoundingType: 'Floor',
      BankAccountId: 9,
    });
  });
});
