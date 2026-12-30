import { describe, expect, it } from 'vitest';
import { searchEntries, toLedger } from './entries';
import type { LedgerRowDto } from './types';

const rowOf = (row: Partial<LedgerRowDto>): LedgerRowDto => ({
  dteDate: '2026-12-01T00:00:00',
  strCode: 'ZZT-1',
  transactionTypeName: 'ZZT type',
  officeName: 'ZZT branch',
  chartOfAccSubName: ' ZZT account',
  partnerName: null,
  strDescription: ' ZZT note ',
  subledgerHeaderId: 5,
  numDebit: 0,
  numCredit: 0,
  ...row,
});

const rows = [
  rowOf({ subledgerHeaderId: 0, strCode: null, strDescription: 'Opening Balance', numDebit: 100 }),
  rowOf({ numDebit: 0.1 }),
  rowOf({ numDebit: 0.2, strCode: 'ZZT-2' }),
  rowOf({ numCredit: 150.3, strCode: 'ZZT-3' }),
];

describe('toLedger', () => {
  it('keeps the opening balance out of the totals of the period', () => {
    expect(toLedger(rows).totals).toEqual({
      opening: 100,
      debit: 0.3,
      credit: 150.3,
      closing: -50,
    });
  });

  it('gives every entry its running balance and trimmed texts', () => {
    const { entries } = toLedger(rows);
    expect(entries.map((entry) => entry.balance)).toEqual([100, 100.1, 100.3, -50]);
    expect(entries.map((entry) => entry.isOpening)).toEqual([true, false, false, false]);
    expect(entries[1]).toMatchObject({
      account: 'ZZT account',
      partner: '',
      narration: 'ZZT note',
    });
  });
});

describe('searchEntries', () => {
  it('looks in every text and keeps the balances', () => {
    const { entries } = toLedger(rows);
    expect(searchEntries(entries, ' zzt-3 ').map((entry) => entry.balance)).toEqual([-50]);
    expect(searchEntries(entries, '')).toHaveLength(4);
    expect(searchEntries(entries, 'nothing')).toEqual([]);
  });
});
