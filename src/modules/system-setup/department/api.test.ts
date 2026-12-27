import { describe, expect, it } from 'vitest';
import { unwrap, type Paged } from '@/shared/api';
import type { BusinessUnit } from '@/shared/session';
import { toDepartmentRequest } from './api';
import { departmentListResponse } from './fixtures';
import type { DepartmentDto } from './types';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const row = unwrap<Paged<DepartmentDto>>(departmentListResponse).Items[0] as DepartmentDto;

describe('toDepartmentRequest', () => {
  it('upper-cases a typed code and trims the name on create', () => {
    const values = { DepartmentCode: ' gro ', DepartmentName: ' Grocery ' };
    expect(toDepartmentRequest(bu, undefined, values)).toEqual({
      AccountID: 1,
      BusinessUnitID: 1,
      DepartmentCode: 'GRO',
      DepartmentName: 'Grocery',
      ImageSource: null,
      IsActive: true,
    });
  });

  it('sends no code when it is empty, so the server makes one', () => {
    const values = { DepartmentCode: ' ', DepartmentName: 'Grocery' };
    expect(toDepartmentRequest(bu, undefined, values).DepartmentCode).toBeNull();
  });

  it('keeps the code, image and status of the loaded record on edit', () => {
    const loaded = { ...row, ImageSource: '/img/1.png', IsActive: false };
    const body = toDepartmentRequest(bu, loaded, { DepartmentCode: 'X', DepartmentName: 'New' });
    expect(body).toMatchObject({
      DepartmentCode: 'PBD',
      DepartmentName: 'New',
      ImageSource: '/img/1.png',
      IsActive: false,
    });
  });
});
