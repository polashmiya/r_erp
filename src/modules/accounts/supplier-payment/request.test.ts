import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { dues, line } from './fixtures';
import { newPayment, toGrnPayment, toSupplierPayment } from './request';

const bu = {
  accountId: 1,
  accountName: 'ZZT account',
  businessUnitId: 2,
  name: 'ZZT unit',
} as BusinessUnit;

const values = {
  ...newPayment(),
  paymentDate: '2026-12-28',
  instrumentDate: '2026-12-29',
  branchId: 4,
  instrumentNo: ' ZZT-9 ',
  payeeName: 'ZZT payee',
  remarks: ' ZZT ',
  lines: [{ ...line, rowAmount: 500, discount: 30 }],
};

const bank = { chartOfAccId: 60, value: 6, label: '0001', labelWithName: 'ZZT bank' };

describe('toSupplierPayment', () => {
  it('sends a cash payment without bank details', () => {
    const { header, row } = toSupplierPayment(
      bu,
      { ...values, mode: 'cash', advanceAmount: 10 },
      { chartOfAccId: 50 },
      dues,
    );
    expect(header).toMatchObject({
      accountId: 1,
      businessUnitName: 'ZZT unit',
      branchId: 4,
      isBank: false,
      bankAccountId: 0,
      instrumentNo: '',
      instrumentDate: null,
      paymentType: '',
      chartofAccId: 50,
      supplierId: 3,
      supplierName: 'ZZT supplier',
      advanceAmount: 10,
      additionalAmount: 0,
      isClearInvoice: false,
      remarks: 'ZZT',
    });
    expect(row).toEqual([
      {
        paidAmount: 500,
        discountAmount: 30,
        adjustmentAmount: 0,
        vds: 0,
        tds: 0,
        purchaseReceiveId: 7,
        purchaseReceiveCode: 'GRN-ZZT-7',
      },
    ]);
  });

  it('sends the bank account and the instrument', () => {
    const heads = {
      chartOfAccId: 60,
      bank,
      adjustment: { value: 70, label: 'ZZT adjustment' },
      employee: { value: 80, label: 'ZZT employee' },
    };
    const { header } = toSupplierPayment(bu, { ...values, mode: 'bank' }, heads, dues);
    expect(header).toMatchObject({
      isBank: true,
      bankAccountId: 6,
      bankAccountNumber: '0001',
      paymentType: 'Cheque',
      instrumentNo: 'ZZT-9',
      instrumentDate: '2026-12-29',
      chartofAccId: 60,
      adjustingChartOfAccId: 70,
      adjustingChartOfAccName: 'ZZT adjustment',
      salesForceId: 80,
      salesForceName: 'ZZT employee',
    });
  });

  it('marks a clearing', () => {
    const { header } = toSupplierPayment(
      bu,
      { ...values, mode: 'clear' },
      { chartOfAccId: 0 },
      dues,
    );
    expect(header).toMatchObject({ isClearInvoice: true, isBank: false, chartofAccId: 0 });
  });
});

describe('toGrnPayment', () => {
  it('names the supplier on every GRN', () => {
    const { header, row } = toGrnPayment(
      bu,
      { ...values, mode: 'bank' },
      { chartOfAccId: 60, bank },
    );
    expect(header).toMatchObject({ payeeName: 'ZZT payee', isBank: true });
    expect(header).not.toHaveProperty('supplierId');
    expect(row[0]).toMatchObject({ supplierId: 3, supplierName: 'ZZT supplier', paidAmount: 500 });
  });
});
