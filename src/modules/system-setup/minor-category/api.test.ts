import { describe, expect, it } from 'vitest';
import { unwrap, type Paged } from '@/shared/api';
import type { BusinessUnit } from '@/shared/session';
import { toMinorCategoryRequest } from './api';
import { minorCategoryListResponse } from './fixtures';
import type { MinorCategoryDto } from './types';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const row = unwrap<Paged<MinorCategoryDto>>(minorCategoryListResponse).Items[0] as MinorCategoryDto;

describe('toMinorCategoryRequest', () => {
  it('sends the sub category and a trimmed name, not the category', () => {
    const values = { CategoryID: 28, SubCategoryID: 205, MinorCategoryName: ' Sweet Curd ' };
    expect(toMinorCategoryRequest(bu, undefined, values)).toEqual({
      AccountID: 1,
      BusinessUnitID: 1,
      SubCategoryID: 205,
      MinorCategoryName: 'Sweet Curd',
      ImageSource: null,
      IsActive: true,
    });
  });

  it('keeps the image and status of the loaded record on edit', () => {
    const loaded = { ...row, ImageSource: '/img/1.png', IsActive: false };
    const values = { CategoryID: 28, SubCategoryID: 206, MinorCategoryName: 'New' };
    expect(toMinorCategoryRequest(bu, loaded, values)).toMatchObject({
      SubCategoryID: 206,
      MinorCategoryName: 'New',
      ImageSource: '/img/1.png',
      IsActive: false,
    });
  });
});
