import type { BusinessUnit } from '@/shared/session';
import type {
  ProfileBankDto,
  ProfileBankFormValues,
  ProfileBankRequestDto,
  SupplierDto,
  SupplierFormValues,
  SupplierRequestDto,
} from './types';

const LEGACY_EMPTY = '0';

export const textOrNull = (value?: string | null) => value?.trim() || null;

export const withoutLegacyZero = (value: string) => (value === LEGACY_EMPTY ? '' : value);

export function toBankRequest(values: ProfileBankFormValues): ProfileBankRequestDto {
  const { BankId, MobileBankingName } = values;
  return {
    BankId: BankId ?? null,
    BankBranchId: (BankId && values.BankBranchId) || null,
    BankAccountName: BankId ? textOrNull(values.BankAccountName) : null,
    BankAccountNumber: BankId ? textOrNull(values.BankAccountNumber) : null,
    RoutingNo: BankId ? textOrNull(values.RoutingNo) : null,
    MobileBankingName: MobileBankingName ?? null,
    MobileBankingNumber: MobileBankingName ? textOrNull(values.MobileBankingNumber) : null,
  };
}

export const NEW_BANK_VALUES: ProfileBankFormValues = {
  BankAccountName: '',
  BankAccountNumber: '',
  RoutingNo: '',
  MobileBankingNumber: '',
};

export const toBankValues = (row: ProfileBankDto): ProfileBankFormValues => ({
  BankId: row.BankId || undefined,
  BankBranchId: row.BankBranchId || undefined,
  BankAccountName: row.BankAccountName,
  BankAccountNumber: row.BankAccountNumber,
  RoutingNo: row.RoutingNo,
  MobileBankingName: row.MobileBankingName || undefined,
  MobileBankingNumber: row.MobileBankingNumber,
});

export const NEW_SUPPLIER: SupplierFormValues = {
  ...NEW_BANK_VALUES,
  SupplierName: '',
  BusinessName: '',
  SupplierCode: '',
  IsActive: true,
  ContactPerson: '',
  Mobile: '',
  AlternateMobile: '',
  Email: '',
  Address: '',
  City: '',
  Notes: '',
  IsAnonymous: false,
  IsForeign: false,
  TinNumber: '',
  BinNumber: '',
  files: [],
};

export const toSupplierValues = (row: SupplierDto): SupplierFormValues => ({
  ...toBankValues(row),
  SupplierName: row.SupplierName,
  BusinessName: row.BusinessName,
  SupplierCode: row.SupplierCode,
  IsActive: row.IsActive,
  ContactPerson: row.ContactPerson,
  Mobile: row.Mobile,
  AlternateMobile: withoutLegacyZero(row.AlternateMobile),
  Email: row.Email,
  Address: row.Address,
  City: row.City,
  GroupId: row.GroupId || undefined,
  Notes: row.Notes,
  PaymentTypeId: row.PaymentTypeId || undefined,
  PaymentDays: row.PaymentDays,
  CreditLimit: row.CreditLimit,
  IsAnonymous: row.IsAnonymous,
  IsForeign: row.IsForeign,
  TinNumber: row.TinNumber,
  BinNumber: row.BinNumber,
  files: [],
});

export const toSupplierCopy = (row: SupplierDto): SupplierFormValues => ({
  ...toSupplierValues(row),
  SupplierCode: '',
  IsActive: true,
});

export const toSupplierRequest = (
  bu: BusinessUnit,
  row: SupplierDto | undefined,
  values: SupplierFormValues,
): SupplierRequestDto => ({
  AccountId: bu.accountId,
  BusinessUnitId: bu.businessUnitId,
  BranchId: row?.BranchId ?? 0,
  SupplierName: values.SupplierName.trim(),
  BusinessName: textOrNull(values.BusinessName),
  SupplierCode: row?.SupplierCode ?? textOrNull(values.SupplierCode),
  IsActive: values.IsActive,
  ContactPerson: textOrNull(values.ContactPerson),
  Mobile: textOrNull(values.Mobile),
  AlternateMobile: textOrNull(values.AlternateMobile),
  Email: textOrNull(values.Email),
  Address: textOrNull(values.Address),
  City: textOrNull(values.City),
  GroupId: values.GroupId ?? 0,
  Notes: textOrNull(values.Notes),
  PaymentTypeId: values.PaymentTypeId ?? 0,
  PaymentDays: values.PaymentDays ?? null,
  CreditLimit: values.CreditLimit ?? null,
  ...toBankRequest(values),
  IsAnonymous: values.IsAnonymous,
  IsForeign: values.IsForeign,
  TinNumber: values.IsAnonymous ? null : textOrNull(values.TinNumber),
  BinNumber: values.IsAnonymous ? null : textOrNull(values.BinNumber),
});
