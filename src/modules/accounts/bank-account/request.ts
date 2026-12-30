import type { BusinessUnit } from '@/shared/session';
import { OVERDRAFT_TYPE } from './constants';
import type {
  AccountsLookupDto,
  BankAccountDto,
  BankAccountFormValues,
  BankAccountRequestDto,
  BankBranchFormValues,
} from './types';

export const NEW_BANK_ACCOUNT: BankAccountFormValues = {
  BankAccHolderName: '',
  BankAccountNumber: '',
  Signatory: '',
  IsActive: true,
};

export const toBankAccountForm = (row: BankAccountDto): BankAccountFormValues => ({
  BankAccHolderName: row.BankAccHolderName,
  BankAccountNumber: row.BankAccountNumber,
  BankId: row.BankId || undefined,
  BankBranchId: row.BankBranchId || undefined,
  BankAccountTypeId: row.BankAccountTypeId || undefined,
  ChartOfAccId: row.ChartOfAccId || undefined,
  LimitAmount: row.LimitAmount || null,
  Signatory: row.Signatory ?? '',
  IsActive: row.IsActive,
});

export function toBankAccountRequest(
  bu: BusinessUnit,
  values: BankAccountFormValues,
  row?: BankAccountDto,
): BankAccountRequestDto {
  const { ChartOfAccId, LimitAmount } =
    values.BankAccountTypeId === OVERDRAFT_TYPE || !row ? values : row;
  return {
    AccountId: bu.accountId,
    BusinessUnitId: bu.businessUnitId,
    BankId: values.BankId ?? 0,
    BankBranchId: values.BankBranchId ?? 0,
    BankAccountTypeId: values.BankAccountTypeId ?? 0,
    ChartOfAccId: ChartOfAccId ?? 0,
    BankAccHolderName: values.BankAccHolderName.trim(),
    BankAccountNumber: values.BankAccountNumber.trim(),
    IsNonBankWallet: row?.IsNonBankWallet ?? false,
    LimitAmount: LimitAmount ?? 0,
    Signatory: values.Signatory.trim() || null,
    IsActive: values.IsActive,
  };
}

export const toBranchRequest = (BankId: number, values: BankBranchFormValues) => ({
  BankId,
  BankBranchName: values.BankBranchName.trim(),
  BankBranchCode: values.BankBranchCode?.trim() || null,
  District: values.District?.trim() || null,
  RoutingNo: values.RoutingNo?.trim() || null,
  BranchAddress: values.BranchAddress?.trim() || null,
});

export const withCode = ({ Name, Code }: Pick<AccountsLookupDto, 'Name' | 'Code'>) =>
  [Code, Name].filter(Boolean).join(' · ');

export const ledgerOf = (row: BankAccountDto) =>
  withCode({ Name: row.ChartOfAccName, Code: row.ChartOfAccCode });
