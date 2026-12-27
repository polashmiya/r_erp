import type { UploadFile } from 'antd';
import type { LookupItem } from '@/kits/lookups';

export interface ProfileLookupDto {
  Id: number;
  Name: string;
  Code: string | null;
  Extra: string | null;
}

export interface ProfileOption extends LookupItem {
  code: string | null;
  extra: string | null;
}

export interface ProfileBankDto {
  BankId: number;
  BankName: string;
  BankBranchId: number;
  BankBranchName: string;
  BankAccountName: string;
  BankAccountNumber: string;
  RoutingNo: string;
  MobileBankingName: string;
  MobileBankingNumber: string;
}

export interface ProfileBankRequestDto {
  BankId: number | null;
  BankBranchId: number | null;
  BankAccountName: string | null;
  BankAccountNumber: string | null;
  RoutingNo: string | null;
  MobileBankingName: string | null;
  MobileBankingNumber: string | null;
}

export interface ProfileBankFormValues {
  BankId?: number;
  BankBranchId?: number;
  BankAccountName: string;
  BankAccountNumber: string;
  RoutingNo: string;
  MobileBankingName?: string;
  MobileBankingNumber: string;
}

export interface SupplierListDto {
  SupplierId: number;
  SupplierCode: string;
  SupplierName: string;
  BusinessName: string;
  GroupId: number;
  GroupName: string;
  ContactPerson: string;
  Mobile: string;
  Address: string;
  IsActive: boolean;
  PaymentTypeId: number;
  PaymentTypeName: string;
  PaymentDays: number;
  CreditLimit: number;
  IsVatRegistered: boolean;
  IsForeign: boolean;
  IsAnonymous: boolean;
  SupplierBalance: number;
}

export interface SupplierDto extends ProfileBankDto {
  SupplierId: number;
  SupplierCode: string;
  SupplierName: string;
  BusinessName: string;
  IsActive: boolean;
  ContactPerson: string;
  Mobile: string;
  AlternateMobile: string;
  Email: string;
  Address: string;
  City: string;
  GroupId: number;
  GroupName: string;
  Notes: string;
  PaymentTypeId: number;
  PaymentTypeName: string;
  PaymentDays: number;
  CreditLimit: number;
  SupplierBalance: number;
  AdvanceBalance: number;
  IsAnonymous: boolean;
  IsForeign: boolean;
  IsVatRegistered: boolean;
  TinNumber: string;
  BinNumber: string;
  ItemCount: number;
  AccountId: number;
  BusinessUnitId: number;
  BranchId: number;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedById: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface SupplierRequestDto extends ProfileBankRequestDto {
  AccountId: number;
  BusinessUnitId: number;
  BranchId: number;
  SupplierName: string;
  BusinessName: string | null;
  SupplierCode: string | null;
  IsActive: boolean;
  ContactPerson: string | null;
  Mobile: string | null;
  AlternateMobile: string | null;
  Email: string | null;
  Address: string | null;
  City: string | null;
  GroupId: number;
  Notes: string | null;
  PaymentTypeId: number;
  PaymentDays: number | null;
  CreditLimit: number | null;
  IsAnonymous: boolean;
  IsForeign: boolean;
  TinNumber: string | null;
  BinNumber: string | null;
}

export interface SupplierFormValues extends ProfileBankFormValues {
  SupplierName: string;
  BusinessName: string;
  SupplierCode: string;
  IsActive: boolean;
  ContactPerson: string;
  Mobile: string;
  AlternateMobile: string;
  Email: string;
  Address: string;
  City: string;
  GroupId?: number;
  Notes: string;
  PaymentTypeId?: number;
  PaymentDays?: number | null;
  CreditLimit?: number | null;
  IsAnonymous: boolean;
  IsForeign: boolean;
  TinNumber: string;
  BinNumber: string;
  files: UploadFile[];
}

export interface SupplierStatsDto {
  TotalSuppliers: number;
  ActiveSuppliers: number;
  InactiveSuppliers: number;
  OnCreditTerms: number;
  ActiveGroups: number;
}

export interface SupplierStatisticsDto {
  SupplierId: number;
  TotalPurchaseValue: number;
  OutstandingPayable: number;
  TotalOrdersYtd: number;
  TotalOrders: number;
  LastPurchaseDate: string | null;
  ActiveItemCount: number;
}

export interface SupplierPurchaseHistoryDto {
  PurchaseReceiveId: number;
  PurchaseReceiveCode: string;
  TransactionDate: string;
  SupplierInvoiceNo: string;
  PurchaseOrderCode: string;
  TotalQuantity: number;
  TotalNetCost: number;
  TotalPaidAmount: number;
  TotalPendingAmount: number;
  IsApproved: boolean;
  IsCancelled: boolean;
}
