import { describe, expect, it } from 'vitest';
import { filtersOf, noOptions, t, trialRowOf } from './fixtures';
import { visibleLines } from './tree';
import { buildTrialBalance } from './trial-balance';

const rows = [
  trialRowOf({ ChartOfAccId: 13, ChartOfAccGroupId: 3, numCredit: 80, numDebit: 10 }),
  trialRowOf({
    ChartOfAccId: 3,
    ChartOfAccGroupId: 1,
    numDebit: 60.1,
    PartnerGL: JSON.stringify([
      { ...trialRowOf({ numDebit: 60.1 }), PartnerGroupName: 'ZZT retail' },
      { ...trialRowOf({}), PartnerGroupName: null },
    ]),
  }),
  trialRowOf({ ChartOfAccId: 7, ChartOfAccGroupId: 2, numDebit: 9.9 }),
  trialRowOf({ ChartOfAccId: 40, ChartOfAccGroupId: 7 }),
];

describe('buildTrialBalance', () => {
  it('shows the net of each account on one side, with totals after assets and liabilities', () => {
    const { lines, total, difference } = buildTrialBalance(rows, filtersOf(), noOptions, t);

    expect(lines.map((line) => [line.name, ...line.values])).toEqual([
      ['ZZT group 2', 9.9, 0],
      ['ZZT group 1', 60.1, 0],
      ['statement.totalAssets', 70, 0],
      ['ZZT group 3', 0, 70],
      ['statement.totalLiabilities', 0, 70],
    ]);
    expect(total?.values).toEqual([70, 70]);
    expect(difference).toBe(0);
  });

  it('puts the partner groups under their account', () => {
    const { lines } = buildTrialBalance(rows, filtersOf(), noOptions, t);
    const all = visibleLines(lines, () => true);

    expect(all.filter((line) => line.kind === 'part').map((line) => line.name)).toEqual([
      'ZZT retail',
      'statement.noGroup',
    ]);
    expect(new Set(all.map((line) => line.key)).size).toBe(all.length);
  });

  it('adds the zero accounts only when asked, and never in the standard view', () => {
    const count = (view: 'standard' | 'openingClosing', showZero: boolean) =>
      buildTrialBalance(rows, filtersOf({ view }), { ...noOptions, showZero }, t).lines.length;

    expect(count('standard', true)).toBe(5);
    expect(count('openingClosing', false)).toBe(5);
    expect(count('openingClosing', true)).toBe(6);
  });

  it('makes two columns for every month', () => {
    const row = {
      ...trialRowOf({ numDebitOpening: 5, numDebitClosing: 12 }),
      September_2026_Debit: 10,
      September_2026_Credit: 0,
      October_2026_Debit: 0,
      October_2026_Credit: 3,
    };
    const { columns, total } = buildTrialBalance(
      [row],
      filtersOf({ view: 'byMonth' }),
      noOptions,
      t,
    );

    expect(columns.map((column) => column.title)).toEqual([
      'statement.opening',
      'Sep 2026 statement.debit',
      'Sep 2026 statement.credit',
      'Oct 2026 statement.debit',
      'Oct 2026 statement.credit',
      'statement.closing',
    ]);
    expect(total?.values).toEqual([5, 10, 0, 0, 3, 12]);
  });
});
