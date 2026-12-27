import { describe, expect, it } from 'vitest';
import { unwrap } from '@/shared/api';
import type { BusinessUnit } from '@/shared/session';
import { supplyTypeOf, toCreateRequest, toEditRequest } from './api';
import { vatListResponse } from './fixtures';
import type { VatSetupDto } from './types';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const [purchase, sales] = unwrap<VatSetupDto[]>(vatListResponse) as [VatSetupDto, VatSetupDto];

describe('toCreateRequest', () => {
  it('fills only the purchase supply type for a purchase VAT', () => {
    expect(
      toCreateRequest(bu, {
        VatName: ' Purchase 15 ',
        VatPercentage: 15,
        TransactionType: 'Purchase',
        SupplyTypeId: 3,
      }),
    ).toEqual({
      VatName: 'Purchase 15',
      VatPercentage: 15,
      PurchaseSupplyTypeID: '3',
      SalesSupplyTypeID: '0',
      IsActive: true,
      AccountID: 1,
      BusinessUnitID: 1,
    });
  });

  it('fills only the sales supply type for a sales VAT', () => {
    expect(
      toCreateRequest(bu, {
        VatName: 'Sales 5',
        VatPercentage: 5,
        TransactionType: 'Sales',
        SupplyTypeId: 7,
      }),
    ).toMatchObject({ PurchaseSupplyTypeID: '0', SalesSupplyTypeID: '7' });
  });
});

describe('toEditRequest', () => {
  it('sends the loaded percentage and supply types with a new name', () => {
    expect(toEditRequest(bu, sales, { VatName: ' New name ' })).toEqual({
      VatName: 'New name',
      VatPercentage: 5,
      PurchaseSupplyTypeID: '0',
      SalesSupplyTypeID: '7',
      IsActive: true,
      AccountID: 1,
      BusinessUnitID: 1,
    });
  });

  it('flips only IsActive for a status change', () => {
    expect(toEditRequest(bu, purchase, { IsActive: false })).toMatchObject({
      VatName: 'Purchase VAT 15%',
      IsActive: false,
    });
  });
});

describe('supplyTypeOf', () => {
  it('reads the supply type of the side that is set', () => {
    expect(supplyTypeOf(purchase)).toBe(3);
    expect(supplyTypeOf(sales)).toBe(7);
  });
});
