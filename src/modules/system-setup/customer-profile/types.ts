import type { UploadFile } from 'antd';
import type {
  ProfileBankDto,
  ProfileBankFormValues,
  ProfileBankRequestDto,
} from '@/modules/system-setup/supplier-profile/types';

export interface CustomerListDto {
  CustomerId: number;
  CustomerCode: string;
  CustomerName: string;
  BillingName: string;
  GroupId: number;
  GroupName: string;
  Mobile: string;
  ContactNo: string;
  BonusPoint: number;
  LastPointRedeemDate: string | null;
  OfficeId: number;
  OfficeName: string;
  BillingAddress: string;
  CreditLimit: number;
  CustomerType: string;
  IsActive: boolean;
  CreatedAt: string | null;
}

export interface CustomerDto extends ProfileBankDto {
  CustomerId: number;
  CustomerCode: string;
  CustomerName: string;
  BillingName: string;
  Mobile: string;
  Email: string;
  OfficeId: number;
  OfficeName: string;
  IsActive: boolean;
  CustomerType: string;
  CreditDays: number;
  CreditLimit: number;
  CustomerBalance: number;
  AdvanceBalance: number;
  MaritalStatus: string;
  MarriageDate: string | null;
  BirthdayDate: string | null;
  Gender: string;
  Nid: string;
  GroupId: number;
  GroupName: string;
  BinNumber: string;
  TinNumber: string;
  TradeLicenseNumber: string;
  IsForeign: boolean;
  IsAnonymous: boolean;
  IsVatNotApplicable: boolean;
  ContactPerson: string;
  ContactNo: string;
  BillingAddress: string;
  PointOfferId: number;
  PointOfferName: string;
  PointExpiryDays: number;
  BonusPoint: number;
  LastPointRedeemDate: string | null;
  Remarks: string;
  IsCreatedFromPos: boolean;
  AccountId: number;
  BusinessUnitId: number;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedById: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface CustomerRequestDto extends ProfileBankRequestDto {
  AccountId: number;
  BusinessUnitId: number;
  CustomerCode: string | null;
  CustomerName: string;
  BillingName: string | null;
  Mobile: string | null;
  Email: string | null;
  OfficeId: number;
  IsActive: boolean;
  CreditDays: number | null;
  CreditLimit: number | null;
  MaritalStatus: string | null;
  MarriageDate: string | null;
  BirthdayDate: string | null;
  Gender: string | null;
  Nid: string | null;
  GroupId: number;
  BinNumber: string | null;
  TinNumber: string | null;
  TradeLicenseNumber: string | null;
  IsForeign: boolean;
  IsAnonymous: boolean;
  IsVatNotApplicable: boolean;
  ContactPerson: string | null;
  ContactNo: string | null;
  BillingAddress: string | null;
  PointOfferId: number;
  PointExpiryDays: number | null;
  Remarks: string | null;
}

export interface CustomerFormValues extends ProfileBankFormValues {
  CustomerCode: string;
  CustomerName: string;
  BillingName: string;
  Mobile: string;
  Email: string;
  OfficeId?: number;
  IsActive: boolean;
  CreditDays?: number | null;
  CreditLimit?: number | null;
  MaritalStatus?: string;
  MarriageDate?: string | null;
  BirthdayDate?: string | null;
  Gender?: string;
  Nid: string;
  GroupId?: number;
  BinNumber: string;
  TinNumber: string;
  TradeLicenseNumber: string;
  IsForeign: boolean;
  IsAnonymous: boolean;
  IsVatNotApplicable: boolean;
  ContactPerson: string;
  ContactNo: string;
  BillingAddress: string;
  PointOfferId?: number;
  PointExpiryDays?: number | null;
  Remarks: string;
  files: UploadFile[];
}

export interface CustomerStatsDto {
  TotalCustomers: number;
  ActiveCustomers: number;
  InactiveCustomers: number;
}

export interface CustomerStatisticsDto {
  CustomerId: number;
  CreditLimit: number;
  OutstandingBalance: number;
  CreditUsedPercent: number;
  TotalPurchaseValue: number;
  TotalOrders: number;
  AverageBasket: number;
  LastPurchaseDate: string | null;
  BonusPoint: number;
  LoyaltyTier: string;
  LastPointRedeemDate: string | null;
  MemberSince: string | null;
}
