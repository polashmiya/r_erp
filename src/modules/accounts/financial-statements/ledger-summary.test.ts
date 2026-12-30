import { describe, expect, it } from 'vitest';
import { LEDGER } from '@/kits/ledger';
import { filtersOf, ledgerRowOf, noOptions, t } from './fixtures';
import { buildLedger } from './ledger-summary';

describe('buildLedger', () => {
  it('leaves out rows without any movement', () => {
    const { lines, total } = buildLedger(
      [ledgerRowOf({ numDebit: 5, numClosing: 5 }), ledgerRowOf({ intReffId: 2 })],
      filtersOf(),
      noOptions,
      t,
    );
    expect(lines).toHaveLength(1);
    expect(total?.values).toEqual([0, 5, 0, 5]);
  });

  it('keeps only advances: a customer in credit, a supplier in debit', () => {
    const rows = [
      ledgerRowOf({ intReffId: 1, numDebit: 5, numClosing: 5 }),
      ledgerRowOf({ intReffId: 2, numCredit: 5, numClosing: -5 }),
    ];
    const idsOf = (ledgerType: typeof LEDGER.customer | typeof LEDGER.supplier) =>
      buildLedger(
        rows,
        filtersOf({ ledgerType }),
        { ...noOptions, onlyAdvances: true },
        t,
      ).lines.map((line) => line.ledger?.id);
    expect(idsOf(LEDGER.customer)).toEqual([2]);
    expect(idsOf(LEDGER.supplier)).toEqual([1]);
  });

  it('groups by branch and drops the branch from the name', () => {
    const row = { strName: 'ZZT cash (North)', officeId: 4, officeName: 'North' };
    const { lines } = buildLedger(
      [
        ledgerRowOf({ ...row, officeId: 5, officeName: 'South', numDebit: 1, numClosing: 1 }),
        ledgerRowOf({ ...row, numDebit: 2, numClosing: 2 }),
      ],
      filtersOf({ view: 'byBranch' }),
      noOptions,
      t,
    );
    expect(lines.map((line) => [line.name, line.values[3]])).toEqual([
      ['North', 2],
      ['South', 1],
    ]);
    expect(lines[0]!.items![0]).toMatchObject({ name: 'ZZT cash', ledger: { branchId: 4 } });
  });

  it('opens the ledger of the partner under an account', () => {
    const { lines } = buildLedger(
      [ledgerRowOf({ intReffId: 7, numDebit: 1 })],
      filtersOf({ ledgerType: LEDGER.partnersOfAccount, accountId: 13 }),
      noOptions,
      t,
    );
    expect(lines[0]!.ledger).toMatchObject({ typeId: LEDGER.supplier, id: 7 });
  });
});
