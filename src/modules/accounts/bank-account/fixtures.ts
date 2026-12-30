import type { BusinessUnit } from '@/shared/session';
import type { BankAccountDto } from './types';

export const unit = { accountId: 1, businessUnitId: 2, name: 'ZZT unit' } as BusinessUnit;

export const bankAccount: BankAccountDto = {
  BankAccountId: 90,
  AccountId: 1,
  BusinessUnitId: 2,
  BankId: 5,
  BankName: 'ZZT BANK',
  BankShortName: 'ZZT',
  BankBranchId: 51,
  BankBranchName: 'ZZT MAIN',
  RoutingNo: '000000051',
  BankAccHolderName: 'ZZT shop',
  BankAccountNumber: '1000-1',
  BankAccountTypeId: 2,
  BankAccountTypeName: 'Current Account',
  ChartOfAccId: 700,
  ChartOfAccName: 'ZZT: 1000-1',
  ChartOfAccCode: '010102099',
  IsActive: false,
  IsNonBankWallet: true,
  LimitAmount: 0,
  Signatory: null,
  CreatedById: 1,
  CreatedByName: 'ZZT user',
  CreatedAt: '2026-01-02T10:00:00',
  ModifiedById: 0,
  ModifiedByName: '',
  ModifiedAt: null,
};
