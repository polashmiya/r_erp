import { describe, expect, it } from 'vitest';
import { ApiError, unwrap } from '@/shared/api';
import type { BusinessUnit } from '@/shared/session';
import { toUomRequest } from './api';
import { uomCreateResponse, uomDuplicateResponse, uomListResponse } from './fixtures';
import type { UomDto } from './types';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const [row] = unwrap<UomDto[]>(uomListResponse) as [UomDto];

describe('toUomRequest', () => {
  it('builds a create body with the selected unit, an upper-case code and trimmed text', () => {
    expect(
      toUomRequest(bu, undefined, {
        UomCode: ' box ',
        UomName: ' Box ',
        UomDescription: '   ',
        IsDecimalAllowed: false,
      }),
    ).toEqual({
      UomCode: 'BOX',
      UomName: 'Box',
      UomDescription: null,
      IsDecimalAllowed: false,
      IsActive: true,
      AccountID: 1,
      BranchID: 1,
    });
  });

  it('sends the whole loaded record on edit, with the form values on top', () => {
    expect(toUomRequest(bu, row, { UomName: 'Roti', UomDescription: 'Bread' })).toEqual({
      UomCode: 'ROTI',
      UomName: 'Roti',
      UomDescription: 'Bread',
      IsDecimalAllowed: true,
      IsActive: true,
      AccountID: 1,
      BranchID: 1,
    });
  });

  it('flips only IsActive for a status change and keeps the decimal flag', () => {
    const body = toUomRequest(bu, row, { IsActive: false });
    expect(body.IsActive).toBe(false);
    expect(body.IsDecimalAllowed).toBe(true);
    expect(body.UomCode).toBe('ROTI');
  });
});

describe('UOM responses', () => {
  it('unwraps a created record', () => {
    expect(unwrap<UomDto>(uomCreateResponse).UomID).toBe(18);
  });

  it('keeps the server message of a failed save', () => {
    expect(() => unwrap(uomDuplicateResponse)).toThrow(
      new ApiError('This UOM Code already exists.'),
    );
  });
});
