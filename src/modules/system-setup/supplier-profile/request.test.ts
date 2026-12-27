import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { supplierRow } from './fixtures';
import { NEW_SUPPLIER, toSupplierCopy, toSupplierRequest, toSupplierValues } from './request';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

describe('toSupplierRequest', () => {
  it('sends the whole loaded record back when nothing was changed', () => {
    const body = toSupplierRequest(bu, supplierRow, toSupplierValues(supplierRow));
    const same = [
      'SupplierName',
      'SupplierCode',
      'IsActive',
      'BranchId',
      'GroupId',
      'PaymentTypeId',
      'PaymentDays',
      'CreditLimit',
      'BankId',
      'BankBranchId',
      'BankAccountNumber',
      'RoutingNo',
      'MobileBankingName',
      'MobileBankingNumber',
      'TinNumber',
      'BinNumber',
    ] as const;
    for (const key of same) expect(body[key], key).toBe(supplierRow[key]);
    expect(body).toMatchObject({ AlternateMobile: null, Notes: null });
  });

  it('trims texts and sends no code on create, so the server makes one', () => {
    const body = toSupplierRequest(bu, undefined, {
      ...NEW_SUPPLIER,
      SupplierName: ' New Traders ',
      SupplierCode: ' ',
      Mobile: ' 000-000-0003 ',
    });
    expect(body).toMatchObject({
      SupplierName: 'New Traders',
      SupplierCode: null,
      Mobile: '000-000-0003',
      BranchId: 0,
      IsActive: true,
      BankId: null,
    });
  });

  it('drops the bank fields without a bank and the number without a provider', () => {
    const values = toSupplierValues(supplierRow);
    const body = toSupplierRequest(bu, supplierRow, {
      ...values,
      BankId: undefined,
      MobileBankingName: undefined,
    });
    expect(body).toMatchObject({
      BankId: null,
      BankBranchId: null,
      BankAccountName: null,
      BankAccountNumber: null,
      RoutingNo: null,
      MobileBankingName: null,
      MobileBankingNumber: null,
    });
  });

  it('sends no TIN and BIN for an anonymous supplier', () => {
    const values = { ...toSupplierValues(supplierRow), IsAnonymous: true };
    expect(toSupplierRequest(bu, supplierRow, values)).toMatchObject({
      TinNumber: null,
      BinNumber: null,
    });
  });
});

describe('toSupplierCopy', () => {
  it('starts an active record without the old code', () => {
    expect(toSupplierCopy(supplierRow)).toMatchObject({
      SupplierName: 'Sample Traders',
      SupplierCode: '',
      IsActive: true,
    });
  });
});
