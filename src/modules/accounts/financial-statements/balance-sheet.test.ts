import { describe, expect, it } from 'vitest';
import { buildBalanceSheet } from './balance-sheet';
import { accountOf, filtersOf, noOptions, t } from './fixtures';
import { visibleLines } from './tree';

const sheet = {
  nonCurrentAssets: [accountOf({ amount: 30 })],
  currentAssets: [accountOf({ chartOfAccId: 2, amount: 70, officeId: 5, officeName: 'ZZT north' })],
  totalAssets: 100,
  nonCurrentLiabilities: [],
  currentLiabilities: [
    accountOf({
      chartOfAccId: 13,
      amount: 45,
      partnerGroupCategory: [{ partnerGroupName: 'ZZT makers', amount: -45 }],
    }),
  ],
  equity: [accountOf({ chartOfAccId: 0, chartOfAccName: 'Net income', amount: 50 })],
};

describe('buildBalanceSheet', () => {
  it('totals assets, liabilities and equity and tells the difference', () => {
    const { lines, total, difference } = buildBalanceSheet(sheet, filtersOf(), noOptions, t);

    expect(
      lines.filter((line) => line.kind === 'total').map((line) => [line.key, ...line.values]),
    ).toEqual([
      ['totalAssets', 100],
      ['totalLiabilities', 45],
      ['totalEquity', 50],
    ]);
    expect(total?.values).toEqual([95]);
    expect(difference).toBe(5);
  });

  it('shows the partner groups of a liability with the sign of the liability', () => {
    const { lines } = buildBalanceSheet(sheet, filtersOf(), noOptions, t);
    const part = visibleLines(lines, () => true).find((line) => line.kind === 'part');
    expect(part).toMatchObject({ name: 'ZZT makers', values: [45] });
  });

  it('opens the ledger of the branch of the row, and none for a counted row', () => {
    const { lines } = buildBalanceSheet(
      sheet,
      filtersOf({ view: 'byBranch', branchId: 9 }),
      noOptions,
      t,
    );
    const accounts = visibleLines(lines, () => true).filter((line) => line.kind === 'account');
    expect(accounts.map((line) => line.ledger?.branchId)).toEqual([
      undefined,
      5,
      undefined,
      undefined,
    ]);
    expect(accounts.map((line) => !!line.ledger)).toEqual([true, true, true, false]);
  });
});
