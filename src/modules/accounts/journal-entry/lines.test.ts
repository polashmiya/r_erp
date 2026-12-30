import { describe, expect, it } from 'vitest';
import { VOUCHER } from './constants';
import { lineOf } from './fixtures';
import { isAdded, linesProblem, newLine, totalsOf } from './lines';
import type { VoucherLine } from './types';

const RECEIVABLE = 3;
const head = { Value: 20, Label: 'ZZT rent', Code: '08' };
const problemOf = (lines: VoucherLine[], ControlAmount: number | null = null) =>
  linesProblem({ VoucherTypeId: VOUCHER.journal, ControlAmount, lines });
const balanced = [lineOf(1, { IsDebit: true }), lineOf(2)];

describe('newLine', () => {
  it('starts on the debit side and then fills in what is missing', () => {
    expect(newLine(VOUCHER.journal, head, [])).toMatchObject({ IsDebit: true, Amount: null });
    expect(newLine(VOUCHER.journal, head, [lineOf(1, { IsDebit: true })])).toMatchObject({
      IsDebit: false,
      Amount: 100,
    });
    expect(newLine(VOUCHER.contra, head, [lineOf(1)])).toMatchObject({
      IsDebit: true,
      Amount: 100,
    });
  });

  it('never fills an amount for cash and bank vouchers', () => {
    expect(newLine(VOUCHER.cashPayment, head, [lineOf(1)])).toMatchObject({
      IsDebit: false,
      Amount: null,
    });
  });
});

describe('isAdded', () => {
  it('allows the accounts with partners more than once', () => {
    expect(isAdded([lineOf(1)], 1)).toBe(true);
    expect(isAdded([lineOf(RECEIVABLE)], RECEIVABLE)).toBe(false);
  });
});

describe('totalsOf', () => {
  it('adds up each side without rounding noise', () => {
    const lines = [lineOf(1, { Amount: 0.1 }), lineOf(2, { Amount: 0.2 }), ...balanced];
    expect(totalsOf(lines)).toEqual({ debit: 100, credit: 100.3, total: 200.3 });
  });
});

describe('linesProblem', () => {
  it('wants lines, amounts and partners', () => {
    expect(problemOf([])).toEqual({ key: 'noLines' });
    expect(problemOf([lineOf(1, { Amount: 0 })])).toEqual({
      key: 'noAmount',
      name: 'ZZT account 1',
    });
    expect(problemOf([lineOf(RECEIVABLE)])).toMatchObject({ key: 'noCustomer' });
    expect(problemOf([lineOf(13)])).toMatchObject({ key: 'noSupplier' });
  });

  it('refuses the same account and partner twice', () => {
    const customer = (key: number, PartnerId: number) =>
      lineOf(RECEIVABLE, { key, PartnerId, IsDebit: key === 1 });
    expect(problemOf([customer(1, 8), customer(2, 8)])).toMatchObject({ key: 'duplicate' });
    expect(problemOf([customer(1, 8), customer(2, 9)])).toBeNull();
  });

  it('wants equal sides only for journal and contra', () => {
    const lines = [lineOf(1, { IsDebit: true, Amount: 150 }), lineOf(2)];
    expect(problemOf(lines)).toEqual({ key: 'unbalanced', amount: 50 });
    expect(
      linesProblem({ VoucherTypeId: VOUCHER.cashReceive, ControlAmount: null, lines }),
    ).toBeNull();
  });

  it('keeps each side, or the total, within the control amount', () => {
    expect(problemOf(balanced, 100)).toBeNull();
    expect(problemOf(balanced, 99.99)).toEqual({ key: 'overControl' });
    const cash = { VoucherTypeId: VOUCHER.cashReceive, lines: [lineOf(1), lineOf(2)] };
    expect(linesProblem({ ...cash, ControlAmount: 199 })).toEqual({ key: 'overControl' });
    expect(linesProblem({ ...cash, ControlAmount: 200 })).toBeNull();
  });
});
