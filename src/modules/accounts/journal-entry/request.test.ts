import { describe, expect, it } from 'vitest';
import { VOUCHER } from './constants';
import { lineOf, rowOf, template, unit, voucher } from './fixtures';
import {
  newVoucher,
  nextVoucher,
  templateValues,
  toTemplateRequest,
  toVoucherRequest,
  toVoucherValues,
} from './request';

const journal = {
  ...newVoucher(),
  TransactionDate: '2026-12-30',
  BranchId: 3,
  CashAccountId: 1,
  BankAccountId: 9,
  ManualNarration: ' ZZT ',
  lines: [
    lineOf(3, { IsDebit: true, PartnerId: 8, PartnerName: 'ZZT customer', Remarks: ' x ' }),
    lineOf(20),
  ],
};

describe('toVoucherValues', () => {
  it('takes the bank side out of the lines', () => {
    const values = toVoucherValues(voucher);
    expect(values).toMatchObject({
      TransactionDate: '2026-12-20',
      BankAccountId: 9,
      CashAccountId: undefined,
      InstrumentDate: '2026-12-21',
    });
    expect(values.lines.map((line) => [line.ChartOfAccId, line.Amount, line.IsDebit])).toEqual([
      [20, 200, false],
      [21, 100, false],
    ]);
  });

  it('finds the cash account on the debit side of a receive', () => {
    const values = toVoucherValues({
      ...voucher,
      VoucherTypeId: VOUCHER.cashReceive,
      BankAccountId: null,
      Rows: [rowOf(20, -300), rowOf(1, 300)],
    });
    expect(values.CashAccountId).toBe(1);
    expect(values.lines).toHaveLength(1);
  });

  it('keeps both sides of a journal', () => {
    const rows = [rowOf(20, -300), rowOf(1, 300)];
    const { lines } = toVoucherValues({ ...voucher, VoucherTypeId: VOUCHER.journal, Rows: rows });
    expect(lines.map((line) => line.IsDebit)).toEqual([false, true]);
  });
});

describe('toVoucherRequest', () => {
  it('sends the sides of a journal and no cash or bank details', () => {
    const request = toVoucherRequest(unit, journal);
    expect(request).toMatchObject({
      AccountId: 1,
      BusinessUnitId: 2,
      VoucherTypeId: 5,
      ManualNarration: 'ZZT',
      Remarks: null,
    });
    expect(request).not.toHaveProperty('CashAccountId');
    expect(request).not.toHaveProperty('JournalVoucherHeaderId');
    expect(request.Rows[0]).toEqual({
      ChartOfAccId: 3,
      PartnerId: 8,
      PartnerTypeCode: 'Customer',
      IsDebit: true,
      Amount: 100,
      Remarks: 'x',
    });
  });

  it('sends only what belongs to a cash voucher', () => {
    const request = toVoucherRequest(unit, { ...journal, VoucherTypeId: VOUCHER.cashPayment });
    expect(request).toMatchObject({ CashAccountId: 1, BankAccountId: null, InstrumentType: null });
    expect(request.Rows[1]).not.toHaveProperty('IsDebit');
  });

  it('keeps the id and the attachment of the edited voucher', () => {
    expect(toVoucherRequest(unit, toVoucherValues(voucher), voucher)).toMatchObject({
      JournalVoucherHeaderId: 7,
      StrAttachmentId: 'zzt-file',
      BankAccountId: 9,
      CashAccountId: null,
      InstrumentType: 'RTGS',
      InstrumentNo: 'ZZT-5',
      InstrumentDate: '2026-12-21',
    });
  });
});

describe('templates', () => {
  it('fill the lines on their own side and leave the date alone', () => {
    const values = templateValues(template);
    expect(values).not.toHaveProperty('TransactionDate');
    expect(values).toMatchObject({ TemplateId: 5, BranchId: 3, ControlAmount: 500 });
    expect(values.lines?.map((line) => line.IsDebit)).toEqual([true, false]);
  });

  it('are sent with a trimmed name and the control amount', () => {
    const request = toTemplateRequest(unit, { ...journal, ControlAmount: 0 }, ' ZZT ', 5);
    expect(request).toMatchObject({ TemplateId: 5, TemplateName: 'ZZT', ControlAmount: null });
    expect(toTemplateRequest(unit, journal, 'ZZT')).not.toHaveProperty('TemplateId');
  });
});

describe('nextVoucher', () => {
  it('keeps the date, branch, type and account but nothing that was entered', () => {
    expect(nextVoucher({ ...journal, TemplateId: 5, InstrumentNo: 'ZZT' })).toMatchObject({
      TemplateId: undefined,
      TransactionDate: '2026-12-30',
      BranchId: 3,
      CashAccountId: 1,
      InstrumentNo: '',
      ManualNarration: '',
      lines: [],
    });
  });
});
