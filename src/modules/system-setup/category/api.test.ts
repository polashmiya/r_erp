import { describe, expect, it } from 'vitest';
import { unwrap, type Paged } from '@/shared/api';
import type { BusinessUnit } from '@/shared/session';
import { toCategoryOptions, toCategoryRequest } from './api';
import { categoryListResponse } from './fixtures';
import type { CategoryDto } from './types';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const row = unwrap<Paged<CategoryDto>>(categoryListResponse).Items[0] as CategoryDto;

describe('toCategoryRequest', () => {
  it('upper-cases the code and trims the name on create', () => {
    const values = { DepartmentID: 1, CategoryCode: ' bev ', CategoryName: ' Beverages ' };
    expect(toCategoryRequest(bu, undefined, values)).toEqual({
      AccountID: 1,
      BusinessUnitID: 1,
      DepartmentID: 1,
      CategoryCode: 'BEV',
      CategoryName: 'Beverages',
      ImageSource: null,
      IsActive: true,
    });
  });

  it('keeps the code, image and status of the loaded record on edit', () => {
    const loaded = { ...row, ImageSource: '/img/1.png', IsActive: false };
    const values = { DepartmentID: 2, CategoryCode: 'X', CategoryName: 'New' };
    expect(toCategoryRequest(bu, loaded, values)).toMatchObject({
      DepartmentID: 2,
      CategoryCode: 'BLT',
      CategoryName: 'New',
      ImageSource: '/img/1.png',
      IsActive: false,
    });
  });
});

describe('toCategoryOptions', () => {
  const rows: CategoryDto[] = [
    row,
    { ...row, CategoryID: 2, CategoryName: 'Old', IsActive: false },
    { ...row, CategoryID: 3, CategoryName: 'Other', DepartmentID: 2 },
  ];
  const ids = (...args: [number?, number?]) =>
    toCategoryOptions(rows, ...args).map((item) => item.value);

  it('gives the active categories, of one department when it is known', () => {
    expect(ids()).toEqual([58, 3]);
    expect(ids(1)).toEqual([58]);
  });

  it('keeps the inactive category a record already uses, under its own department only', () => {
    expect(ids(1, 2)).toEqual([58, 2]);
    expect(ids(2, 2)).toEqual([3]);
  });
});
