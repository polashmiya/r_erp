import type { UploadFile } from 'antd';
import type { ROUNDING_TYPES } from './constants';

export type RoundingType = (typeof ROUNDING_TYPES)[number];

export type BranchScope = 'all' | 'single' | 'multi';

export interface WalletListDto {
  WalletId: number;
  WalletName: string;
  WalletCode: string;
  WalletTypeId: number;
  WalletTypeName: string;
  CommissionPercentage: number;
  IsCash: boolean;
  BankAccountId: number | null;
  BankAccountNo: string;
  BankName: string;
  BankBranchName: string;
  BranchScope: BranchScope;
  BranchCount: number;
  BranchSummary: string;
  DisplayOrder: number | null;
  RoundingType: RoundingType;
  IsReferenceRequired: boolean;
  IsCustomerMobile: boolean;
  IsRestrictReturnOrExchange: boolean;
  IsEarnLoyaltyPoints: boolean;
  Remarks: string;
  HasAttachment: boolean;
  IsActive: boolean;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedById: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface WalletBranchDto {
  BranchId: number;
  BranchCode: string;
  BranchName: string;
}

export interface WalletDto extends WalletListDto {
  AttachmentName: string;
  Branches: WalletBranchDto[];
}

export interface WalletRequestDto {
  AccountId: number;
  BusinessUnitId: number;
  WalletName: string;
  WalletTypeId: number;
  WalletCode: string | null;
  DisplayOrder: number | null;
  IsActive: boolean;
  CommissionPercentage: number;
  IsCash: boolean;
  BankAccountId: number | null;
  BranchScope: BranchScope;
  BranchIds: number[];
  RoundingType: RoundingType;
  IsReferenceRequired: boolean;
  IsCustomerMobile: boolean;
  IsRestrictReturnOrExchange: boolean;
  IsEarnLoyaltyPoints: boolean;
  Remarks: string | null;
}

export interface WalletFormValues {
  WalletName: string;
  WalletTypeId?: number;
  WalletCode: string;
  DisplayOrder?: number | null;
  IsActive: boolean;
  CommissionPercentage?: number;
  IsCash: boolean;
  BankAccountId?: number;
  scope: 'all' | 'selected';
  BranchIds: number[];
  RoundingType: RoundingType;
  IsReferenceRequired: boolean;
  IsCustomerMobile: boolean;
  IsRestrictReturnOrExchange: boolean;
  IsEarnLoyaltyPoints: boolean;
  Remarks: string;
  files: UploadFile[];
}

export interface WalletStatsDto {
  Total: number;
  Active: number;
  Inactive: number;
}

export interface WalletTypeDto {
  WalletTypeId: number;
  WalletTypeName: string;
}

export interface WalletBankAccountDto {
  BankAccountId: number;
  DisplayName: string;
}

export interface WalletUserDto {
  UserId: number;
  UserName: string;
}
