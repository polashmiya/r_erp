import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { customerRow } from './fixtures';
import { NEW_CUSTOMER, toCustomerRequest, toCustomerValues } from './request';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

describe('toCustomerRequest', () => {
  it('sends the whole loaded record back when nothing was changed', () => {
    const body = toCustomerRequest(bu, customerRow, toCustomerValues(customerRow));
    const same = [
      'CustomerName',
      'CustomerCode',
      'BillingName',
      'Mobile',
      'IsActive',
      'OfficeId',
      'GroupId',
      'PointOfferId',
      'PointExpiryDays',
      'CreditDays',
      'CreditLimit',
      'MaritalStatus',
      'MarriageDate',
      'BirthdayDate',
      'Nid',
      'TradeLicenseNumber',
      'IsVatNotApplicable',
      'BankId',
      'BankBranchId',
      'BankAccountNumber',
      'MobileBankingName',
      'MobileBankingNumber',
    ] as const;
    for (const key of same) expect(body[key], key).toBe(customerRow[key]);
    expect(body.Remarks).toBeNull();
  });

  it('trims texts and sends no code on create, so the server makes one', () => {
    const body = toCustomerRequest(bu, undefined, {
      ...NEW_CUSTOMER,
      CustomerName: ' New Store ',
      CustomerCode: ' ',
      OfficeId: 7,
      PointOfferId: 2,
    });
    expect(body).toMatchObject({
      CustomerName: 'New Store',
      CustomerCode: null,
      OfficeId: 7,
      PointOfferId: 2,
      GroupId: 0,
      IsActive: true,
      BankId: null,
    });
  });

  it('sends no marriage date for a single customer', () => {
    const values = { ...toCustomerValues(customerRow), MaritalStatus: 'Single' };
    expect(toCustomerRequest(bu, customerRow, values).MarriageDate).toBeNull();
  });
});
