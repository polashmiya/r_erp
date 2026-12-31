import { describe, expect, it } from 'vitest';
import { groups } from './fixtures';
import {
  branchKeys,
  childType,
  filterChart,
  lockOf,
  parentChoices,
  rulesOf,
  toChart,
  toRows,
} from './tree';
import type { ChartNode } from './types';

const chart = toChart(groups);
const rows = toRows(chart);
const find = (key: string) => rows.find((row) => row.key === key)!;
const keys = (nodes: ChartNode[]) => toRows(nodes).map((row) => row.key);

describe('toChart', () => {
  it('sorts every level by code and keeps the parents', () => {
    expect(rows.map((row) => row.key)).toEqual([
      'group-1',
      'class-1',
      'category-28',
      'account-7',
      'category-5',
      'account-1',
      'account-2',
      'account-3',
      'class-9',
      'category-70',
      'group-2',
    ]);
    expect(find('account-1').parents.map((row) => row.key)).toEqual([
      'group-1',
      'class-1',
      'category-5',
    ]);
  });

  it('adds the amounts up to the group, in whole cents', () => {
    expect(find('category-5').amount).toBe(-4.7);
    expect(find('group-1').amount).toBe(5.3);
    expect(find('group-2').amount).toBe(0);
  });
});

describe('filterChart', () => {
  it('keeps the parents of a match and everything under a matching parent', () => {
    expect(keys(filterChart(chart, { search: 'ACCOUNT 2' }))).toEqual([
      'group-1',
      'class-1',
      'category-5',
      'account-2',
    ]);
    expect(keys(filterChart(chart, { search: 'category 28' }))).toEqual([
      'group-1',
      'class-1',
      'category-28',
      'account-7',
    ]);
  });

  it('shows the inactive accounts and categories with their parents', () => {
    expect(keys(filterChart(chart, { search: '', view: 'inactive' }))).toEqual([
      'group-1',
      'class-1',
      'category-5',
      'account-3',
      'class-9',
      'category-70',
    ]);
  });

  it('leaves out inactive rows and empty branches in the active view', () => {
    const active = keys(filterChart(chart, { search: '', view: 'active' }));
    expect(active).not.toContain('account-3');
    expect(active).not.toContain('class-9');
    expect(active).not.toContain('group-2');
  });

  it('can show one group, and keeps the full amounts', () => {
    expect(keys(filterChart(chart, { search: '', group: '2' }))).toEqual(['group-2']);
    expect(filterChart(chart, { search: 'account 2' })[0]?.amount).toBe(5.3);
  });
});

describe('rows', () => {
  it('hides what is under a closed row', () => {
    expect(toRows(chart, ['class-1']).map((row) => row.key)).toEqual([
      'group-1',
      'class-1',
      'class-9',
      'category-70',
      'group-2',
    ]);
    expect(toRows(chart, branchKeys(chart))).toHaveLength(2);
  });
});

describe('what a row allows', () => {
  it('lets own rows do everything and system rows only their code', () => {
    expect(rulesOf(find('account-2'))).toEqual({
      canAdd: false,
      canEdit: true,
      canDelete: true,
      canSwitch: true,
    });
    expect(lockOf(find('account-2'))).toBeNull();
    expect(rulesOf(find('account-1'))).toMatchObject({ canEdit: true, canDelete: false });
    expect(lockOf(find('account-1'))).toBe('system');
    expect(lockOf(find('category-5'))).toBe('system');
  });

  it('keeps the bank accounts to their code', () => {
    expect(rulesOf(find('category-28')).canAdd).toBe(false);
    expect(rulesOf(find('account-7'))).toMatchObject({ canDelete: false, canSwitch: false });
    expect(lockOf(find('account-7'))).toBe('bank');
  });

  it('never deletes a group, and a class has no status', () => {
    expect(rulesOf(find('group-1'))).toMatchObject({ canAdd: true, canEdit: false });
    expect(rulesOf(find('group-1')).canDelete).toBe(false);
    expect(rulesOf(find('class-9'))).toMatchObject({ canDelete: true, canSwitch: false });
    expect(lockOf(find('class-9'))).toBe('class');
  });

  it('only switches on or deletes an inactive row', () => {
    expect(rulesOf(find('category-70'))).toEqual({
      canAdd: false,
      canEdit: false,
      canDelete: true,
      canSwitch: true,
    });
  });
});

describe('moving a row', () => {
  it('offers the classes, or the open categories, of the same group', () => {
    expect(parentChoices(chart, find('category-70')).map((option) => option.label)).toEqual([
      '01 · ZZT class 1',
      '09 · ZZT class 9',
    ]);
    expect(parentChoices(chart, find('account-2'))).toEqual([
      {
        value: 'class-1',
        label: '01 · ZZT class 1',
        options: [{ value: 5, label: '0105 · ZZT category 5' }],
      },
    ]);
  });

  it('knows what comes under a row', () => {
    expect(childType(find('group-2'))).toBe('class');
    expect(childType(find('category-5'))).toBe('account');
  });
});
