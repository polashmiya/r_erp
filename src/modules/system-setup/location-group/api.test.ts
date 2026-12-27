import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { toLocationGroupRequest } from './api';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

describe('toLocationGroupRequest', () => {
  it('adds the selected unit and trims the name', () => {
    expect(
      toLocationGroupRequest(bu, { LocationGroupName: ' Ground Floor ', LocationTypeID: 2 }),
    ).toEqual({
      AccountID: 1,
      BusinessUnitID: 1,
      LocationGroupName: 'Ground Floor',
      LocationTypeID: 2,
    });
  });
});
