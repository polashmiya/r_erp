import { describe, expect, it } from 'vitest';
import { LEDGER } from '@/kits/ledger';
import { STATEMENT_API } from './constants';
import { filtersOf } from './fixtures';
import { ledgerPeriod, toStatementRequest } from './request';

describe('toStatementRequest', () => {
  it('asks an as-of trial balance from the first day of the books', () => {
    expect(toStatementRequest('trial', filtersOf({ branchId: 3 }))).toEqual({
      url: STATEMENT_API.trial,
      params: { fromDate: '1980-01-01', toDate: '2026-10-31', branchId: 3, typeId: 3 },
    });
  });

  it('sends the chosen branches as one text and 0 for all of them', () => {
    const { url, params } = toStatementRequest(
      'balance',
      filtersOf({ view: 'byBranch', branchId: 9, branchIds: [1, 2] }),
    );
    expect(url).toBe(STATEMENT_API.balanceByBranch);
    expect(params).toEqual({
      fromDate: '2026-10-01',
      toDate: '2026-10-31',
      branchIds: '1,2',
    });
    expect(toStatementRequest('income', filtersOf({ view: 'byBranch' })).params).toMatchObject({
      branchIds: '0',
    });
  });

  it('sends only the filters that belong to the ledger type', () => {
    const chosen = {
      accountIds: [4, 5],
      accountId: 13,
      partnerGroupId: 2,
      partner: { Value: 7, Label: 'ZZT', Code: null },
      search: ' zzt ',
    };
    const paramsOf = (ledgerType: (typeof LEDGER)[keyof typeof LEDGER]) =>
      toStatementRequest('ledger', filtersOf({ ...chosen, ledgerType })).params;
    const common = { fromDate: '2026-10-01', toDate: '2026-10-31', branchId: 0 };

    expect(paramsOf(LEDGER.account)).toEqual({ ...common, typeId: 4, reffIds: '4,5' });
    expect(paramsOf(LEDGER.bank)).toEqual({ ...common, typeId: 8 });
    expect(paramsOf(LEDGER.supplier)).toEqual({
      ...common,
      typeId: 2,
      reffId: 7,
      partnerGroupId: 2,
      search: 'zzt',
    });
    expect(paramsOf(LEDGER.partnersOfAccount)).toEqual({
      ...common,
      typeId: 9,
      chartOfAccId: 13,
      partnerGroupId: 2,
      search: 'zzt',
    });
  });
});

describe('ledgerPeriod', () => {
  it('opens the last thirty days from an as-of view and the months from a monthly one', () => {
    expect(ledgerPeriod('trial', filtersOf())).toEqual(['2026-10-01', '2026-10-31']);
    expect(ledgerPeriod('trial', filtersOf({ view: 'byMonth' }))).toEqual([
      '2026-09-01',
      '2026-10-31',
    ]);
  });
});
