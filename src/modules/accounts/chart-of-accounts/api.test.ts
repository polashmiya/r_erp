import { describe, expect, it } from 'vitest';
import { post, put } from '@/shared/api';
import { toSaveRequest, toStatusRequest } from './api';
import { CHART_API } from './constants';
import { groups, unit } from './fixtures';
import { toChart, toRows } from './tree';

const rows = toRows(toChart(groups));
const find = (key: string) => rows.find((row) => row.key === key)!;
const values = { parentId: 5, name: ' ZZT rent ', code: ' ' };

describe('toSaveRequest', () => {
  it('creates with a trimmed name and lets the server choose the code', () => {
    expect(toSaveRequest(unit, { type: 'account', values })).toEqual({
      send: post,
      url: CHART_API.createAccount,
      body: {
        AccountId: 1,
        BusinessUnitId: 2,
        ChartOfAccCategoryId: 5,
        ChartOfAccName: 'ZZT rent',
        ChartOfAccCode: null,
      },
    });
    expect(toSaveRequest(unit, { type: 'class', values }).body).toMatchObject({
      ChartOfAccClassId: 0,
      ChartOfAccGroupId: 5,
      ChartOfAccClassName: 'ZZT rent',
    });
  });

  it('edits an own row with its name and parent', () => {
    const node = find('category-70');
    expect(toSaveRequest(unit, { type: 'category', node, values })).toMatchObject({
      send: put,
      url: CHART_API.editCategory,
      body: { ChartOfAccCategoryId: 70, ChartOfAccClassId: 5, ChartOfAccCategoryName: 'ZZT rent' },
    });
  });

  it('sends no name for a locked row', () => {
    const edited = { ...values, code: '77' };
    const bank = toSaveRequest(unit, { type: 'account', node: find('account-7'), values: edited });
    expect(bank).toMatchObject({ send: put, body: { ChartOfAccName: null, ChartOfAccCode: '77' } });
    const cls = toSaveRequest(unit, { type: 'class', node: find('class-9'), values: edited });
    expect(cls).toMatchObject({
      send: post,
      body: { ChartOfAccClassId: 9, ChartOfAccClassName: null, ChartOfAccClassCode: '77' },
    });
  });
});

describe('toStatusRequest', () => {
  it('names the account with its parents', () => {
    expect(toStatusRequest(unit, { row: find('account-3'), isActive: true })).toEqual({
      url: CHART_API.accountStatus,
      params: {
        accountId: 1,
        businessUnitId: 2,
        groupId: 1,
        classId: 1,
        categoryId: 5,
        chartOfAccId: 3,
        chartOfAccIdExtensionId: 30,
        isSetActive: true,
      },
    });
  });

  it('names a category without an account', () => {
    expect(toStatusRequest(unit, { row: find('category-70'), isActive: true })).toEqual({
      url: CHART_API.categoryStatus,
      params: {
        accountId: 1,
        businessUnitId: 2,
        groupId: 1,
        classId: 9,
        categoryId: 70,
        isSetActive: true,
      },
    });
  });
});
