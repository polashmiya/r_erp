import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { toMessagePage, toMessageRequest } from './api';
import { branchOf, countReplaced, toCounterTree } from './counters';
import { counterMessageListResponse, counterMessageRow, counterRows } from './fixtures';
import type { CounterMessageFormValues } from './types';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

const values: CounterMessageFormValues = {
  MessageText: ' Thank you ',
  isActive: true,
  scope: 'selected',
  SelectedCounterIds: [1, 2],
};

describe('toMessagePage', () => {
  it('keeps the total that the server sends beside the rows', () => {
    const page = toMessagePage(counterMessageListResponse);
    expect(page).toMatchObject({ TotalCount: 27, Page: 1, PageSize: 10, TotalPages: 3 });
    expect(page.Items).toHaveLength(1);
  });

  it('throws the server message when the call is refused', () => {
    const refused = { ...counterMessageListResponse, success: false, message: 'Not allowed' };
    expect(() => toMessagePage(refused)).toThrow('Not allowed');
  });
});

describe('toMessageRequest', () => {
  it('sends the chosen counters and their one branch', () => {
    expect(toMessageRequest(bu, { values, counters: counterRows })).toEqual({
      AccountID: 1,
      BusinessUnitID: 1,
      BranchID: 2,
      MessageText: 'Thank you',
      isActive: true,
      IsAllCounters: false,
      SelectedCounterIds: [1, 2],
    });
  });

  it('sends no ids and no branch for all counters', () => {
    const body = toMessageRequest(bu, {
      row: counterMessageRow,
      values: { ...values, scope: 'all' },
      counters: counterRows,
    });
    expect(body).toMatchObject({ BranchID: 0, IsAllCounters: true, SelectedCounterIds: [] });
  });

  it('keeps a loaded message for all branches as it is', () => {
    const row = { ...counterMessageRow, BranchID: 0 };
    expect(toMessageRequest(bu, { row, values, counters: counterRows }).BranchID).toBe(0);
  });
});

describe('counters', () => {
  it('groups the counters by branch', () => {
    const tree = toCounterTree(counterRows);
    expect(tree.map((branch) => [branch.title, branch.children.length])).toEqual([
      ['North Branch', 2],
      ['South Branch', 1],
    ]);
  });

  it('has no single branch when the counters are in several', () => {
    expect(branchOf(counterRows, [1, 3])).toBe(0);
  });

  it('counts only counters that print another message now', () => {
    expect(countReplaced(counterRows, [1, 2, 3], 26)).toBe(1);
    expect(countReplaced(counterRows, [1, 2, 3])).toBe(2);
  });
});
