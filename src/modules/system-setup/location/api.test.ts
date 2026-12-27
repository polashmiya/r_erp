import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { toLocationRequest } from './api';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const values = {
  LocationName: ' Rack A-01 ',
  LocationTypeID: 1,
  LocationGroupID: 4,
  BranchID: 1,
  WarehouseID: 2,
  Remarks: ' Near the door ',
};

describe('toLocationRequest', () => {
  it('adds the selected unit and trims the text', () => {
    expect(toLocationRequest(bu, values)).toEqual({
      AccountID: 1,
      BusinessUnitID: 1,
      BranchID: 1,
      WarehouseID: 2,
      LocationName: 'Rack A-01',
      LocationTypeID: 1,
      LocationGroupID: 4,
      Remarks: 'Near the door',
    });
  });

  it('sends null when there is no group and no remark', () => {
    const body = toLocationRequest(bu, { ...values, LocationGroupID: undefined, Remarks: '  ' });
    expect(body.LocationGroupID).toBeNull();
    expect(body.Remarks).toBeNull();
  });
});
