import type { BusinessUnit } from '@/shared/session';
import type { BranchScope, WalletDto, WalletFormValues, WalletRequestDto } from './types';

type WalletRules = Pick<
  WalletFormValues,
  | 'IsCash'
  | 'IsReferenceRequired'
  | 'IsCustomerMobile'
  | 'IsRestrictReturnOrExchange'
  | 'IsEarnLoyaltyPoints'
>;

const settledByBank: WalletRules = {
  IsCash: false,
  IsReferenceRequired: true,
  IsCustomerMobile: false,
  IsRestrictReturnOrExchange: false,
  IsEarnLoyaltyPoints: true,
};

const paper: WalletRules = {
  IsCash: true,
  IsReferenceRequired: true,
  IsCustomerMobile: false,
  IsRestrictReturnOrExchange: true,
  IsEarnLoyaltyPoints: false,
};

export const WALLET_TYPE_RULES: Record<number, WalletRules> = {
  1: settledByBank,
  2: { ...settledByBank, IsCustomerMobile: true },
  3: paper,
  4: paper,
  5: settledByBank,
  6: { ...settledByBank, IsCash: true, IsReferenceRequired: false },
};

export const NEW_WALLET: WalletFormValues = {
  WalletName: '',
  WalletCode: '',
  IsActive: true,
  IsCash: false,
  scope: 'all',
  BranchIds: [],
  RoundingType: 'Round',
  IsReferenceRequired: false,
  IsCustomerMobile: false,
  IsRestrictReturnOrExchange: false,
  IsEarnLoyaltyPoints: true,
  Remarks: '',
  files: [],
};

export const toWalletForm = (row: WalletDto): WalletFormValues => ({
  WalletName: row.WalletName,
  WalletTypeId: row.WalletTypeId || undefined,
  WalletCode: row.WalletCode,
  DisplayOrder: row.DisplayOrder,
  IsActive: row.IsActive,
  CommissionPercentage: row.CommissionPercentage,
  IsCash: row.IsCash,
  BankAccountId: row.BankAccountId ?? undefined,
  scope: row.BranchScope === 'all' ? 'all' : 'selected',
  BranchIds: row.BranchScope === 'all' ? [] : row.Branches.map((branch) => branch.BranchId),
  RoundingType: row.RoundingType,
  IsReferenceRequired: row.IsReferenceRequired,
  IsCustomerMobile: row.IsCustomerMobile,
  IsRestrictReturnOrExchange: row.IsRestrictReturnOrExchange,
  IsEarnLoyaltyPoints: row.IsEarnLoyaltyPoints,
  Remarks: row.Remarks,
  files: [],
});

export const toWalletCopy = (row: WalletDto): WalletFormValues => ({
  ...toWalletForm(row),
  WalletName: '',
  WalletCode: '',
  DisplayOrder: undefined,
});

function branchScope({ scope, BranchIds }: WalletFormValues): BranchScope {
  if (scope === 'all') return 'all';
  return BranchIds.length === 1 ? 'single' : 'multi';
}

export function toWalletRequest(bu: BusinessUnit, values: WalletFormValues): WalletRequestDto {
  const scope = branchScope(values);
  return {
    AccountId: bu.accountId,
    BusinessUnitId: bu.businessUnitId,
    WalletName: values.WalletName.trim(),
    WalletTypeId: values.WalletTypeId ?? 0,
    WalletCode: values.WalletCode.trim() || null,
    DisplayOrder: values.DisplayOrder ?? null,
    IsActive: values.IsActive,
    CommissionPercentage: values.CommissionPercentage ?? 0,
    IsCash: values.IsCash,
    BankAccountId: values.IsCash ? null : (values.BankAccountId ?? null),
    BranchScope: scope,
    BranchIds: scope === 'all' ? [] : values.BranchIds,
    RoundingType: values.RoundingType,
    IsReferenceRequired: values.IsReferenceRequired,
    IsCustomerMobile: values.IsCustomerMobile,
    IsRestrictReturnOrExchange: values.IsRestrictReturnOrExchange,
    IsEarnLoyaltyPoints: values.IsEarnLoyaltyPoints,
    Remarks: values.Remarks.trim() || null,
  };
}
