import { describe, expect, it } from 'vitest';
import { unwrap, type Paged } from '@/shared/api';
import type { BusinessUnit } from '@/shared/session';
import { toSubCategoryOptions, toSubCategoryRequest } from './api';
import { subCategoryListResponse } from './fixtures';
import type { SubCategoryDto } from './types';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const row = unwrap<Paged<SubCategoryDto>>(subCategoryListResponse).Items[0] as SubCategoryDto;

describe('toSubCategoryRequest', () => {
  it('sends the category and a trimmed name, not the department', () => {
    const values = { DepartmentID: 1, CategoryID: 52, SubCategoryName: ' Hair Oil ' };
    expect(toSubCategoryRequest(bu, undefined, values)).toEqual({
      AccountID: 1,
      BusinessUnitID: 1,
      CategoryID: 52,
      SubCategoryName: 'Hair Oil',
      ImageSource: null,
      IsActive: true,
    });
  });

  it('keeps the image and status of the loaded record on edit', () => {
    const loaded = { ...row, ImageSource: '/img/1.png', IsActive: false };
    const values = { DepartmentID: 1, CategoryID: 53, SubCategoryName: 'New' };
    expect(toSubCategoryRequest(bu, loaded, values)).toMatchObject({
      CategoryID: 53,
      SubCategoryName: 'New',
      ImageSource: '/img/1.png',
      IsActive: false,
    });
  });
});

describe('toSubCategoryOptions', () => {
  const rows: SubCategoryDto[] = [
    row,
    { ...row, SubCategoryID: 2, SubCategoryName: 'Old', IsActive: false },
    { ...row, SubCategoryID: 3, SubCategoryName: 'Other', CategoryID: 1 },
  ];
  const ids = (...args: [number?, number?]) =>
    toSubCategoryOptions(rows, ...args).map((item) => item.value);

  it('gives the active sub categories of one category, and none without a category', () => {
    expect(ids(52)).toEqual([294]);
    expect(ids()).toEqual([]);
  });

  it('keeps the inactive sub category a record already uses', () => {
    expect(ids(52, 2)).toEqual([294, 2]);
  });
});
